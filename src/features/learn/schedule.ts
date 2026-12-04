export const reviewDays = [3, 7, 30] as const;
export const passMark = 90;

export type Schedule = { learnedAt: Date | null; reviewCount: number; nextReviewAt: Date | null };
export type LessonState = Schedule & { lessonId: string; weakKeys: string; lastAccuracy: number };
export type RunKind = "initial" | "review" | "practice";

function afterDays(date: Date, count: number) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + count));
}

export function isDue(state: Schedule | undefined, now: Date) {
  return !!state?.nextReviewAt && state.nextReviewAt <= now;
}

export function advance(
  previous: Schedule | null,
  kind: RunKind,
  startingCount: number,
  passed: boolean,
  now: Date,
): Schedule {
  const state = previous ?? { learnedAt: null, reviewCount: 0, nextReviewAt: null };
  if (!state.learnedAt && kind === "initial")
    return { learnedAt: now, reviewCount: 0, nextReviewAt: afterDays(now, reviewDays[0]) };
  if (!state.learnedAt || !passed) return state;
  // An optional session can cross its due date while paused. A completed
  // transfer counts for that review only if its generation is still current.
  if (kind === "initial" || startingCount !== state.reviewCount || !isDue(state, now)) return state;
  const reviewCount = state.reviewCount + 1;
  const gap = reviewCount < reviewDays.length ? reviewDays[reviewCount] - reviewDays[reviewCount - 1] : 0;
  return { learnedAt: state.learnedAt, reviewCount, nextReviewAt: gap ? afterDays(now, gap) : null };
}

export function unlocked(ids: string[], lessonId: string, states: LessonState[]) {
  const index = ids.indexOf(lessonId);
  const learned = new Set(states.filter((state) => state.learnedAt).map((state) => state.lessonId));
  return index >= 0 && (learned.has(lessonId) || ids.slice(0, index).every((id) => learned.has(id)));
}

export function nextLearningLesson(ids: string[], states: Pick<LessonState, "lessonId" | "learnedAt">[]) {
  const learned = new Set(states.filter((s) => s.learnedAt).map((s) => s.lessonId));
  return ids.find((id) => !learned.has(id)) ?? null;
}

export function dateLabel(date: Date | string) {
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(date),
  );
}
