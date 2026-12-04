import assert from "node:assert/strict";
import test from "node:test";
import { course, lessonLines } from "../src/features/learn/curriculum.ts";
import { advance, nextLearningLesson, unlocked } from "../src/features/learn/schedule.ts";
import { grade } from "../src/features/learn/grading.ts";

const day = (n) => new Date(Date.UTC(2026, 11, 2 + n, 12));
const calendar = (d) => d?.toISOString().slice(0, 10);
const acquired = () => advance(null, "initial", 0, true, day(0));
const ids = course.map((lesson) => lesson.id);

test("J+3, J+7 et J+30, puis fin des rappels", () => {
  let state = acquired();
  for (const [step, elapsed] of [3, 7, 30].entries()) {
    assert.equal(calendar(state.nextReviewAt), calendar(day(elapsed)));
    state = advance(state, "review", step, true, day(elapsed));
  }
  assert.equal(state.reviewCount, 3);
  assert.equal(state.nextReviewAt, null);
});

test("Un essai anticipé, échoué ou déjà validé ne fait pas avancer les rappels", () => {
  const state = acquired();
  assert.deepEqual(advance(state, "practice", 0, true, day(1)), state);
  assert.deepEqual(advance(state, "review", 0, false, day(4)), state);
  const recalled = advance(state, "review", 0, true, day(10));
  assert.equal(calendar(recalled.nextReviewAt), calendar(day(14)));
  assert.deepEqual(advance(recalled, "review", 0, true, day(14)), recalled);
});

test("Une révision échue ne prend jamais la place de la prochaine leçon", () => {
  const states = [{ ...acquired(), lessonId: ids[0], weakKeys: "j", lastAccuracy: 96 }];
  assert.equal(nextLearningLesson(ids, states), ids[1]);
  assert.equal(nextLearningLesson(ids, [{ ...states[0], nextReviewAt: day(-1) }]), ids[1]);
  assert.equal(unlocked(ids, ids[2], states), false);
  assert.equal(unlocked(ids, ids[1], states), true);
});

test("Une lettre manquée est réintroduite avec une touche de contraste", () => {
  const [first, second] = lessonLines(course[0], true, "j");
  assert.match(first, /jj/);
  assert.match(first, /fj/);
  assert.ok(second.startsWith(course[0].recall[1]));
});

test("Le serveur vérifie les deux textes et calcule les résultats à partir des compteurs", () => {
  const lines = ["jj ff", "jf fj"];
  const reports = [
    { text: lines[0], errors: { j: 1 } },
    { text: lines[1], errors: {} },
  ];
  assert.deepEqual(grade(lines, reports), { accuracy: 91, mistakes: 1, weakKeys: "j" });
  assert.equal(grade(lines, reports.slice(1)), null);
  assert.equal(grade(lines, [{ text: "xx", errors: {} }, reports[1]]), null);
  assert.equal(grade(lines, [{ text: lines[0], errors: { x: 1 } }, reports[1]]), null);
  assert.equal(calendar(advance(null, "initial", 0, false, day(0)).learnedAt), calendar(day(0)));
});

test("Les textes n’emploient que les caractères déjà introduits dans le parcours", () => {
  const available = new Set(" ");
  for (const lesson of course) {
    for (const ch of lesson.keys.toLowerCase()) available.add(ch);
    for (const variant of [
      lessonLines(lesson, false, ""),
      ...[0, 1, 2].map((n) => lessonLines(lesson, true, "", n)),
    ]) {
      assert.ok(variant.join(" ").length >= 100, lesson.id + " doit former un passage substantiel");
      for (const target of variant) {
        assert.equal(target, target.trim());
        for (const ch of target.toLowerCase()) assert.ok(available.has(ch), lesson.id + " : " + ch);
      }
    }
  }
});

test("Chaque chapitre contient cinq leçons et chaque rappel vérifie le transfert", () => {
  const units = new Set(course.map((lesson) => lesson.unit));
  assert.equal(units.size, 6);
  assert.equal(new Set(course.map((lesson) => lesson.id)).size, 30);
  for (const unit of units) assert.equal(course.filter((lesson) => lesson.unit === unit).length, 5);
  for (const lesson of course) {
    assert.equal(lesson.lines.length, 3);
    assert.equal(lesson.recall.length, 3);
    assert.notEqual(lesson.lines[2], lesson.recall[2]);
  }
});

test("Une reprise démarrée en avance compte si le rappel est échu à sa validation", () => {
  const initial = acquired();
  assert.equal(advance(initial, "practice", 0, true, day(2)).reviewCount, 0);
  const recalled = advance(initial, "practice", 0, true, day(3));
  assert.equal(recalled.reviewCount, 1);
  assert.deepEqual(advance(recalled, "practice", 0, true, day(8)), recalled);
});

test("Une ancienne leçon acquise reste accessible après l’ajout de chapitres", () => {
  const state = { ...acquired(), lessonId: "les-chiffres", weakKeys: "", lastAccuracy: 98 };
  assert.equal(unlocked(ids, state.lessonId, [state]), true);
});
