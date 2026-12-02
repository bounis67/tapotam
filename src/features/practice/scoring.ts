import type { Mode, Result } from "./lessons";

export type Attempt = {
  value: string;
  strokes: number;
  errors: Record<string, number>;
};

export function emptyAttempt(): Attempt {
  return { value: "", strokes: 0, errors: {} };
}

// Count inserted or replaced characters. Deleting a typo keeps its original cost.
export function scoreEdit(previous: Attempt, value: string, target: string): Attempt {
  if (previous.value === value) return previous;
  let start = 0;
  const sharedLength = Math.min(value.length, previous.value.length);
  while (start < sharedLength && previous.value[start] === value[start]) start++;
  let suffix = 0;
  while (suffix < sharedLength - start && previous.value.at(-1 - suffix) === value.at(-1 - suffix)) suffix++;

  const end = value.length - suffix;
  const errors = { ...previous.errors };
  for (let i = start; i < end; i++) {
    if (value[i] !== target[i] && target[i] !== undefined) {
      const expected = target[i].toLocaleLowerCase("fr");
      errors[expected] = (errors[expected] ?? 0) + 1;
    }
  }
  return { value, strokes: previous.strokes + end - start, errors };
}

export function summarize(attempt: Attempt, mode: Mode): Result {
  const mistakes = Object.values(attempt.errors).reduce((sum, count) => sum + count, 0);
  const reviewKeys = Object.keys(attempt.errors)
    .filter((key) => /^\p{L}$/u.test(key))
    .sort((a, b) => attempt.errors[b] - attempt.errors[a])
    .slice(0, 2);
  return {
    mode,
    accuracy: attempt.strokes ? Math.round(100 * (attempt.strokes - mistakes) / attempt.strokes) : 0,
    mistakes,
    reviewKeys,
  };
}
