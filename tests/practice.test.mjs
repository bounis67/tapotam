import assert from "node:assert/strict";
import test from "node:test";
import { lessons, recommend } from "../src/features/practice/lessons.ts";
import { emptyAttempt, normalizeTyping, scoreEdit, summarize } from "../src/features/practice/scoring.ts";

test("Corriger une faute conserve la première frappe dans la précision", () => {
  let attempt = emptyAttempt();
  for (const value of ["f", "fx", "f", "fj"]) {
    attempt = scoreEdit(attempt, value, "fj");
  }
  const result = summarize(attempt, "echauffement");
  assert.deepEqual(result, { mode: "echauffement", accuracy: 67, mistakes: 1, reviewKeys: ["j"] });
  assert.equal(recommend(result).route, "revision");
  assert.match(recommend(result).text, /fj/);
  assert.match(recommend(result).text, /jf/);
});

test("Remplacer une lettre au milieu ne recompte pas les lettres qui suivent", () => {
  const mistake = scoreEdit(emptyAttempt(), "fxj", "fdj");
  const corrected = scoreEdit(mistake, "fdj", "fdj");
  assert.equal(corrected.strokes, 4);
  assert.deepEqual(summarize(corrected, "bases").reviewKeys, ["d"]);
});

test("Après une révision réussie, le parcours avance depuis le niveau travaillé", () => {
  const revision = recommend({ mode: "bases", accuracy: 80, mistakes: 2, reviewKeys: ["f", "k"] });
  const attempt = scoreEdit(emptyAttempt(), revision.text, revision.text);
  assert.equal(recommend(summarize(attempt, revision.mode)), lessons.entrainement);
  assert.equal(recommend(null), lessons.echauffement);
});

test("Une erreur de ponctuation propose de reprendre la phrase entière", () => {
  const result = summarize(scoreEdit(emptyAttempt(), "a!", "a."), "entrainement");
  assert.deepEqual(result.reviewKeys, []);
  assert.equal(recommend(result), lessons.entrainement);
});

test("Les apostrophes, espaces insécables et accents composés restent saisissables", () => {
  assert.equal(normalizeTyping("L’e\u0301te\u0301\u202f!"), "L'été !");
  assert.equal(scoreEdit(emptyAttempt(), "a🪴", "a🪴").strokes, 2);
});
