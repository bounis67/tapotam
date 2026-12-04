export type Mistakes = Record<string, number>;
export type Position = { position: number; errors: Mistakes };
export type Stroke = { position: number; errors: Mistakes; wrong: string };

export function errorsEqual(a: Mistakes, b: Mistakes) {
  return Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((key) => a[key] === b[key]);
}

export function mergePosition(a: Position, b: Position): Position {
  const errors = { ...a.errors };
  for (const [letter, count] of Object.entries(b.errors))
    errors[letter] = Math.max(errors[letter] ?? 0, count);
  return { position: Math.max(a.position, b.position), errors };
}

export function applyCharacters(state: Stroke, inserted: string, text: string): Stroke {
  let { position, wrong, errors } = state;
  for (const key of inserted) {
    if (position >= text.length) break;
    const expected = text[position];
    if (key === expected) {
      position++;
      wrong = "";
    } else {
      const letter = expected.toLocaleLowerCase("fr");
      if (errors === state.errors) errors = { ...errors };
      errors[letter] = Math.min(10000, (errors[letter] ?? 0) + 1);
      wrong = key;
    }
  }
  return { position, wrong, errors };
}

// Native keyboards, IMEs and accessibility tools can replace a selection.
// Only newly entered characters are strokes; a deletion dismisses the error.
export function insertedText(before: string, after: string) {
  let left = 0,
    suffix = 0;
  const length = Math.min(before.length, after.length);
  while (left < length && before[left] === after[left]) left++;
  while (suffix < length - left && before.at(-suffix - 1) === after.at(-suffix - 1)) suffix++;
  return after.slice(left, after.length - suffix);
}

export type StoredStream = {
  firstLine: string;
  secondLine: string;
  thirdLine: string | null;
  completedSeries: number;
  checkpoint: string;
  typedCount: number | null;
  typingErrors: string;
};

export function readStream(run: StoredStream): Position & { text: string } {
  const lines = [run.firstLine, run.secondLine, ...(run.thirdLine ? [run.thirdLine] : [])];
  const text = lines.join(" ");
  if (run.typedCount !== null)
    return { text, position: run.typedCount, errors: JSON.parse(run.typingErrors) };
  // Older attempts acknowledged whole lines, including an implicit separator.
  const position = Math.min(
    text.length,
    lines.slice(0, run.completedSeries).reduce((n, line) => n + line.length + 1, 0),
  );
  const errors: Mistakes = {};
  for (const report of JSON.parse(run.checkpoint) as Mistakes[]) {
    for (const [key, count] of Object.entries(report)) errors[key] = (errors[key] ?? 0) + count;
  }
  return { text, position, errors };
}
