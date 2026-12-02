"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { course, findLesson, lessonLines } from "./curriculum";
import { advance, isDue, passMark, unlocked, type RunKind } from "./schedule";
import { grade, type LineReport } from "./grading";

type RunData = {
  id: string;
  firstLine: string;
  secondLine: string;
  thirdLine: string | null;
  completedSeries: number;
};
export type ActiveLesson = { id: string; lines: string[]; step: number };
export type LessonOutcome = { accuracy: number; mistakes: number; nextReview: string | null };
type Submission = { error: string } | { step: number } | { result: LessonOutcome };

function unpack(run: RunData): ActiveLesson {
  return {
    id: run.id,
    lines: [run.firstLine, run.secondLine, ...(run.thirdLine ? [run.thirdLine] : [])],
    step: run.completedSeries,
  };
}
export async function beginLesson(
  lessonId: string,
  attemptId: string,
): Promise<ActiveLesson | { error: string }> {
  const userId = (await getServerSession(authOptions))?.user?.id;
  const lesson = findLesson(lessonId);
  if (!userId) return { error: "Reconnecte-toi pour commencer cette leçon." };
  if (!lesson || typeof attemptId !== "string" || !/^[0-9a-f-]{36}$/i.test(attemptId))
    return { error: "Leçon indisponible." };
  const existing = await db.lessonAttempt.findFirst({
    where: { userId, lessonId, finishedAt: null },
    orderBy: [{ completedSeries: "desc" }, { startedAt: "desc" }],
  });
  if (existing) return unpack(existing);
  const states = await db.lessonProgress.findMany({ where: { userId } });
  if (
    !unlocked(
      course.map((item) => item.id),
      lessonId,
      states,
    )
  )
    return { error: "Termine d’abord la leçon précédente." };
  const previous = states.find((s) => s.lessonId === lessonId);
  const kind: RunKind = !previous?.learnedAt
    ? "initial"
    : isDue(previous, new Date())
      ? "review"
      : "practice";
  const [firstLine, secondLine, thirdLine] = lessonLines(
    lesson,
    kind !== "initial",
    previous?.weakKeys ?? "",
    previous?.reviewCount ?? 0,
  );
  const run = await db.lessonAttempt.upsert({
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
    },
  });
  if (run.userId !== userId || run.lessonId !== lessonId || run.finishedAt)
    return { error: "Rouvre la leçon pour recommencer." };
  return unpack(run);
}

export async function submitSeries(attemptId: string, step: number, report: LineReport): Promise<Submission> {
  const userId = (await getServerSession(authOptions))?.user?.id;
  if (!userId)
    return { error: "Ta session a expiré. Reconnecte-toi pour reprendre la dernière série enregistrée." };
  if (typeof attemptId !== "string" || attemptId.length > 64 || !Number.isInteger(step))
    return { error: "Séance introuvable." };
  const run = await db.lessonAttempt.findFirst({ where: { id: attemptId, userId } });
  if (!run) return { error: "Séance introuvable." };
  const lines = unpack(run).lines;
  if (step < 0 || step >= lines.length || !grade([lines[step]], [report]))
    return { error: "Recopie entièrement la série avant de la valider." };
  if (run.finishedAt)
    return {
      result: {
        accuracy: run.accuracy!,
        mistakes: run.mistakes!,
        nextReview: run.nextReviewAt?.toISOString() ?? null,
      },
    };
  if (step < run.completedSeries) return { step: run.completedSeries };
  if (step !== run.completedSeries) return { error: "Rouvre la leçon pour retrouver ta série enregistrée." };
  const errors: Record<string, number>[] = JSON.parse(run.checkpoint);
  errors.push(report.errors);
  const last = step === lines.length - 1;
  const score = last
    ? grade(
        lines,
        lines.map((text, i) => ({ text, errors: errors[i] })),
      )
    : null;
  if (last && !score) return { error: "Bilan incomplet. Rouvre la leçon." };
  const now = new Date();
  const saved = await db.$transaction(async (tx) => {
    const changed = await tx.lessonAttempt.updateMany({
      where: { id: run.id, userId, completedSeries: step, finishedAt: null },
      data: {
        completedSeries: step + 1,
        checkpoint: last ? "[]" : JSON.stringify(errors),
        ...(score ? { finishedAt: now, accuracy: score.accuracy, mistakes: score.mistakes } : {}),
      },
    });
    if (changed.count && score) {
      const where = { userId_lessonId: { userId, lessonId: run.lessonId } };
      const previous = await tx.lessonProgress.findUnique({ where });
      const schedule = advance(
        previous,
        run.kind as RunKind,
        run.reviewCount,
        score.accuracy >= passMark,
        now,
      );
      const data = { ...schedule, weakKeys: score.weakKeys, lastAccuracy: score.accuracy };
      await tx.lessonProgress.upsert({
        where,
        update: data,
        create: { userId, lessonId: run.lessonId, ...data },
      });
      const countedAsReview = !!previous && schedule.reviewCount > previous.reviewCount;
      await tx.lessonAttempt.update({
        where: { id: run.id },
        data: {
          nextReviewAt: schedule.nextReviewAt,
          ...(countedAsReview ? { kind: "review" } : {}),
        },
      });
    }
    return tx.lessonAttempt.findUniqueOrThrow({
      where: { id: run.id },
      select: { accuracy: true, mistakes: true, finishedAt: true, completedSeries: true, nextReviewAt: true },
    });
  });
  revalidatePath("/apprendre");
  if (saved.finishedAt)
    return {
      result: {
        accuracy: saved.accuracy!,
        mistakes: saved.mistakes!,
        nextReview: saved.nextReviewAt?.toISOString() ?? null,
      },
    };
  return { step: saved.completedSeries };
}
