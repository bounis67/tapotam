import type { Mode, Result } from "./lessons";

export function normalizeTyping(text: string) {
  return text
    .normalize("NFC")
    .replace(/[‘’]/gu, "'")
    .replace(/[“”]/gu, '"')
    .replace(/[\u00a0\u202f]/gu, " ");
}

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
  const before = Array.from(previous.value);
  const after = Array.from(value);
  const model = Array.from(target);
  let start = 0;
  const sharedLength = Math.min(after.length, before.length);
  while (start < sharedLength && before[start] === after[start]) start++;
  let suffix = 0;
  while (suffix < sharedLength - start && before.at(-1 - suffix) === after.at(-1 - suffix)) suffix++;

  const end = after.length - suffix;
  const errors = { ...previous.errors };
  for (let i = start; i < end; i++) {
    if (after[i] !== model[i] && model[i] !== undefined) {
      const expected = model[i].toLocaleLowerCase("fr");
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
    accuracy: attempt.strokes ? Math.round((100 * (attempt.strokes - mistakes)) / attempt.strokes) : 0,
    mistakes,
    reviewKeys,
  };
}
