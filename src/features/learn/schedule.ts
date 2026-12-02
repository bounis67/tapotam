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
  if (!passed) return state;
  if (!state.learnedAt)
    return { learnedAt: now, reviewCount: 0, nextReviewAt: afterDays(now, reviewDays[0]) };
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

export function nextLesson(ids: string[], states: LessonState[], now: Date) {
  const due = states
    .filter((s) => ids.includes(s.lessonId) && isDue(s, now))
    .sort((a, b) => a.nextReviewAt!.getTime() - b.nextReviewAt!.getTime());
  if (due.length) return { id: due[0].lessonId, reason: "review" as const };
  const learned = new Set(states.filter((s) => s.learnedAt).map((s) => s.lessonId));
  const fresh = ids.find((id) => !learned.has(id));
  return fresh ? { id: fresh, reason: "initial" as const } : null;
}

export function dateLabel(date: Date | string) {
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(date),
  );
}
