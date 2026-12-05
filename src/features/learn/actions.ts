"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { course, findLesson, lessonLines } from "./curriculum";
import { advance, isDue, nextLearningLesson, passMark, unlocked, type RunKind } from "./schedule";
import { grade, type LineReport } from "./grading";
import { errorsEqual, mergePosition, readStream, type Position } from "./stream";

export type Track = "learn" | "review";
export type ActiveLesson = Position & { id: string; text: string; version: number };
export type LessonOutcome = {
  accuracy: number;
  mistakes: number;
  nextReview: string | null;
  nextId: string | null;
};
type Save =
  { error: string; reopen?: boolean } | { saved: Position & { version: number } } | { result: LessonOutcome };

const ids = course.map((item) => item.id);
export async function beginLesson(
  lessonId: string,
  attemptId: string,
  track: Track,
): Promise<ActiveLesson | { error: string } | { completed: true; nextId: string | null }> {
  const userId = (await getServerSession(authOptions))?.user?.id;
  const lesson = findLesson(lessonId);
  if (!userId) return { error: "Reconnecte-toi pour retrouver ta leçon." };
  if (
    !lesson ||
    (track !== "learn" && track !== "review") ||
    typeof attemptId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(attemptId)
  )
    return { error: "Séance indisponible." };
  const active = {
    userId,
    lessonId,
    finishedAt: null,
    replacedBy: null,
    kind: track === "learn" ? "initial" : { in: ["practice", "review"] },
  };
  const [states, open] = await Promise.all([
    db.lessonProgress.findMany({ where: { userId } }),
    db.lessonAttempt.findFirst({
      where: active,
      orderBy: [{ typedCount: "desc" }, { completedSeries: "desc" }, { startedAt: "desc" }],
    }),
  ]);
  const previous = states.find((s) => s.lessonId === lessonId);
  if (track === "review" && !previous?.learnedAt)
    return { error: "Découvre d’abord cette leçon dans le parcours." };
  if (track === "learn" && previous?.learnedAt)
    return { completed: true, nextId: nextLearningLesson(ids, states) };
  if (!open && !unlocked(ids, lessonId, states)) return { error: "Termine d’abord la leçon précédente." };
  const kind: RunKind = track === "learn" ? "initial" : isDue(previous, new Date()) ? "review" : "practice";
  const [firstLine, secondLine, thirdLine] = lessonLines(
    lesson,
    kind === "review",
    previous?.weakKeys ?? "",
    previous?.reviewCount ?? 0,
  );
  let run = open;
  if (open && open.typedCount === null && open.completedSeries === 0) {
    // An untouched legacy exercise can take the longer text. Preserve every existing checkpoint.
    await db.lessonAttempt.updateMany({
      where: {
        id: open.id,
        userId,
        finishedAt: null,
        replacedBy: null,
        typedCount: null,
        completedSeries: 0,
      },
      data: { firstLine, secondLine, thirdLine, typedCount: 0 },
    });
    run = await db.lessonAttempt.findUniqueOrThrow({ where: { id: open.id } });
  }
  if (!run) {
    run = await db.$transaction(async (tx) => {
      // Creating a fresh run and restarting from another tab can race.
      const current = await tx.lessonAttempt.findFirst({ where: active });
      if (current) return current;
      if (
        track === "learn" &&
        (
          await tx.lessonProgress.findUnique({
            where: { userId_lessonId: { userId, lessonId } },
            select: { learnedAt: true },
          })
        )?.learnedAt
      )
        return null;
      return tx.lessonAttempt.upsert({
        where: { id: attemptId },
        update: {},
        create: {
          id: attemptId,
          userId,
          lessonId,
          kind,
          reviewCount: previous?.reviewCount ?? 0,
          firstLine,
          secondLine,
          thirdLine,
          typedCount: 0,
        },
      });
    });
    if (!run) {
      const latest = await db.lessonProgress.findMany({
        where: { userId },
        select: { lessonId: true, learnedAt: true },
      });
      return { completed: true, nextId: nextLearningLesson(ids, latest) };
    }
  }
  if (
    run.userId !== userId ||
    run.lessonId !== lessonId ||
    run.finishedAt ||
    run.replacedBy ||
    (run.kind === "initial") !== (track === "learn")
  )
    return { error: "Rouvre ton parcours pour retrouver la bonne séance." };
  return { id: run.id, ...readStream(run), version: run.saveVersion };
}

// A distinct attempt also isolates delayed checkpoints arriving from another tab.
export async function restartPassage(id: string): Promise<ActiveLesson | { error: string }> {
  const userId = (await getServerSession(authOptions))?.user?.id;
  if (!userId || typeof id !== "string" || id.length > 64)
    return { error: "Reconnecte-toi pour recommencer." };
  return db.$transaction(async (tx) => {
    const old = await tx.lessonAttempt.findFirst({ where: { id, userId } });
    if (!old || old.finishedAt) return { error: "Ce passage est déjà clos. Retrouve-le dans tes révisions." };
    const nextId = old.replacedBy ?? crypto.randomUUID();
    if (!old.replacedBy) {
      const lock = await tx.lessonAttempt.updateMany({
        where: {
          userId,
          lessonId: old.lessonId,
          kind: old.kind === "initial" ? "initial" : { in: ["practice", "review"] },
          replacedBy: null,
          finishedAt: null,
        },
        data: { replacedBy: nextId },
      });
      if (!lock.count) return { error: "La séance a changé dans un autre onglet. Rouvre la leçon." };
      await tx.lessonAttempt.create({
        data: {
          id: nextId,
          userId,
          lessonId: old.lessonId,
          kind: old.kind,
          reviewCount: old.reviewCount,
          firstLine: old.firstLine,
          secondLine: old.secondLine,
          thirdLine: old.thirdLine,
          typedCount: 0,
        },
      });
    }
    const fresh = await tx.lessonAttempt.findFirst({
      where: { id: nextId, userId, finishedAt: null, replacedBy: null },
    });
    if (!fresh) return { error: "La séance a changé. Rouvre la leçon pour la retrouver." };
    return { id: fresh.id, ...readStream(fresh), version: fresh.saveVersion };
  });
}

export async function savePassage(id: string, version: number, report: LineReport): Promise<Save> {
  const userId = (await getServerSession(authOptions))?.user?.id;
  if (!userId) return { error: "Ta session a expiré. Reconnecte-toi pour enregistrer ta frappe." };
  if (typeof id !== "string" || id.length > 64 || !Number.isSafeInteger(version) || version < 0)
    return { error: "Séance introuvable." };
  const run = await db.lessonAttempt.findFirst({ where: { id, userId } });
  if (!run) return { error: "Séance introuvable." };
  if (run.replacedBy) return { error: "Ce passage a été recommencé dans un autre onglet.", reopen: true };
  const previous = readStream(run);
  if (!report || typeof report.text !== "string" || !previous.text.startsWith(report.text))
    return { error: "La saisie ne correspond pas à cette leçon." };
  const score = grade([previous.text], [{ text: previous.text, errors: report.errors }]);
  if (!score) return { error: "Bilan de frappe invalide." };
  async function outcome(accuracy: number, mistakes: number, next: Date | null): Promise<Save> {
    const states = await db.lessonProgress.findMany({
      where: { userId },
      select: { lessonId: true, learnedAt: true },
    });
    return {
      result: {
        accuracy,
        mistakes,
        nextReview: next?.toISOString() ?? null,
        nextId: nextLearningLesson(ids, states),
      },
    };
  }
  if (run.finishedAt) return outcome(run.accuracy!, run.mistakes!, run.nextReviewAt);
  const position = report.text.length,
    last = position === previous.text.length;
  const merged = mergePosition(previous, { position, errors: report.errors });
  if (
    version !== run.saveVersion ||
    position < previous.position ||
    !errorsEqual(merged.errors, report.errors)
  ) {
    return { saved: { position: previous.position, errors: previous.errors, version: run.saveVersion } };
  }
  const now = new Date();
  const saved = await db.$transaction(async (tx) => {
    const change = await tx.lessonAttempt.updateMany({
      where: { id, userId, finishedAt: null, replacedBy: null, saveVersion: version },
      data: {
        typedCount: position,
        typingErrors: JSON.stringify(report.errors),
        saveVersion: { increment: 1 },
        ...(last
          ? {
              completedSeries: run.thirdLine ? 3 : 2,
              checkpoint: "[]",
              finishedAt: now,
              accuracy: score.accuracy,
              mistakes: score.mistakes,
            }
          : {}),
      },
    });
    if (last && change.count) {
      const where = { userId_lessonId: { userId, lessonId: run.lessonId } };
      const prior = await tx.lessonProgress.findUnique({ where });
      const schedule = advance(prior, run.kind as RunKind, run.reviewCount, score.accuracy >= passMark, now);
      const data = { ...schedule, weakKeys: score.weakKeys, lastAccuracy: score.accuracy };
      await tx.lessonProgress.upsert({
        where,
        update: data,
        create: { userId, lessonId: run.lessonId, ...data },
      });
      await tx.lessonAttempt.update({
        where: { id },
        data: {
          nextReviewAt: schedule.nextReviewAt,
          ...(prior && schedule.reviewCount > prior.reviewCount ? { kind: "review" } : {}),
        },
      });
    }
    return tx.lessonAttempt.findUniqueOrThrow({ where: { id } });
  });
  if (saved.replacedBy) return { error: "Ce passage a été recommencé dans un autre onglet.", reopen: true };
  if (saved.finishedAt) {
    revalidatePath("/apprendre");
    revalidatePath("/reviser");
    return outcome(saved.accuracy!, saved.mistakes!, saved.nextReviewAt);
  }
  const synced = readStream(saved);
  return { saved: { position: synced.position, errors: synced.errors, version: saved.saveVersion } };
}
