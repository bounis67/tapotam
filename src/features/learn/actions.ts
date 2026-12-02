"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { course, findLesson, lessonLines } from "./curriculum";
import { advance, isDue, passMark, unlocked, type RunKind } from "./schedule";
import { grade, type LineReport } from "./grading";

export async function beginLesson(lessonId: string, attemptId: string) {
  const userId = (await getServerSession(authOptions))?.user?.id;
  const lesson = findLesson(lessonId);
  if (!userId) return { error: "Reconnecte-toi pour commencer cette leçon." } as const;
  if (!lesson || typeof attemptId !== "string" || !/^[0-9a-f-]{36}$/i.test(attemptId)) return { error: "Leçon indisponible." } as const;
  const states = await db.lessonProgress.findMany({ where: { userId } });
  if (!unlocked(course.map((item) => item.id), lessonId, states)) return { error: "Termine d’abord la leçon précédente." } as const;
  const previous = states.find((s) => s.lessonId === lessonId);
  const kind: RunKind = !previous?.learnedAt ? "initial" : isDue(previous, new Date()) ? "review" : "practice";
  const [firstLine, secondLine] = lessonLines(lesson, kind !== "initial", previous?.weakKeys ?? "");
  const run = await db.lessonAttempt.upsert({
    where: { id: attemptId }, update: {},
    create: { id: attemptId, userId, lessonId, kind, reviewCount: previous?.reviewCount ?? 0, firstLine, secondLine },
  });
  if (run.userId !== userId || run.lessonId !== lessonId || run.finishedAt) return { error: "Reviens au parcours pour lancer une nouvelle séance." } as const;
  return { id: run.id, lines: [run.firstLine, run.secondLine] as [string, string] } as const;
}

export type LessonOutcome = { accuracy: number; mistakes: number; nextReview: string | null };
export async function finishLesson(attemptId: string, reports: LineReport[]): Promise<{ error: string } | { result: LessonOutcome }> {
  const userId = (await getServerSession(authOptions))?.user?.id;
  if (!userId) return { error: "Ta session a expiré. Reconnecte-toi pour enregistrer ta leçon." };
  if (typeof attemptId !== "string" || attemptId.length > 64) return { error: "Séance introuvable." };
  const run = await db.lessonAttempt.findFirst({ where: { id: attemptId, userId } });
  if (!run) return { error: "Séance introuvable." };
  const score = grade([run.firstLine, run.secondLine], reports);
  if (!score) return { error: "Les deux séries doivent être terminées." };
  const now = new Date();
  const saved = await db.$transaction(async (tx) => {
    // Taking the write lock first also serializes two tabs completing the same review.
    const change = await tx.lessonAttempt.updateMany({
      where: { id: run.id, userId, finishedAt: null },
      data: { finishedAt: now, accuracy: score.accuracy, mistakes: score.mistakes },
    });
    if (change.count) {
      const where = { userId_lessonId: { userId, lessonId: run.lessonId } };
      const previous = await tx.lessonProgress.findUnique({ where });
      const schedule = advance(previous, run.kind as RunKind, run.reviewCount, score.accuracy >= passMark, now);
      const data = { ...schedule, weakKeys: score.weakKeys, lastAccuracy: score.accuracy };
      await tx.lessonProgress.upsert({ where, update: data, create: { userId, lessonId: run.lessonId, ...data } });
      await tx.lessonAttempt.update({ where: { id: run.id }, data: { nextReviewAt: schedule.nextReviewAt } });
    }
    return tx.lessonAttempt.findUniqueOrThrow({ where: { id: run.id }, select: { accuracy: true, mistakes: true, nextReviewAt: true } });
  });
  revalidatePath("/apprendre");
  return { result: { accuracy: saved.accuracy!, mistakes: saved.mistakes!, nextReview: saved.nextReviewAt?.toISOString() ?? null } };
}
