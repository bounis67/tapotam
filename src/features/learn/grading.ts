export type LineReport = { text: string; errors: Record<string, number> };

// Only the completed exercise text and counts by expected character leave the browser.
export function grade(lines: string[], reports: unknown) {
  if (!lines.length || !Array.isArray(reports) || reports.length !== lines.length) return null;
  const counts = new Map<string, number>();
  for (const [index, target] of lines.entries()) {
    const report = reports[index];
    if (
      !report ||
      report.text !== target ||
      !report.errors ||
      typeof report.errors !== "object" ||
      Array.isArray(report.errors)
    )
      return null;
    for (const [key, count] of Object.entries(report.errors)) {
      if (
        key.length !== 1 ||
        !target.toLocaleLowerCase("fr").includes(key) ||
        typeof count !== "number" ||
        !Number.isSafeInteger(count) ||
        count < 0 ||
        count > 10000
      )
        return null;
      if (count) counts.set(key, (counts.get(key) ?? 0) + count);
    }
  }
  const mistakes = [...counts.values()].reduce((sum, count) => sum + count, 0);
  const letters = lines.reduce((total, line) => total + line.length, 0);
  const accuracy = Math.round((100 * letters) / (letters + mistakes));
  const weakKeys = [...counts.entries()]
    .filter(([key]) => /^\p{L}$/u.test(key))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([key]) => key)
    .join("");
  return { accuracy, mistakes, weakKeys };
}
