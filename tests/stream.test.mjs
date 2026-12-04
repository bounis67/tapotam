import assert from "node:assert/strict";
import test from "node:test";
import { applyCharacters, insertedText, mergePosition, readStream } from "../src/features/learn/stream.ts";
import { guidance, homes, keyCenter } from "../src/features/learn/keymap.ts";

test("Le ruban avance à chaque bonne touche et reprend immédiatement après une erreur", () => {
  const text = "jf fj",
    start = { position: 0, errors: {}, wrong: "" };
  const wrong = applyCharacters(start, "d", text);
  assert.deepEqual(wrong, { position: 0, errors: { j: 1 }, wrong: "d" });
  const correct = applyCharacters(wrong, "jf ", text);
  assert.deepEqual(correct, { position: 3, errors: { j: 1 }, wrong: "" });
  assert.equal(applyCharacters(correct, "fj", text).position, text.length);
  assert.equal(insertedText("jj", "jjf"), "f");
  assert.equal(insertedText("jx", "j"), "");
});
test("Une ancienne série reprend au bon caractère avec ses erreurs déjà comptées", () => {
  const state = readStream({
    firstLine: "jj ff",
    secondLine: "jf fj",
    thirdLine: null,
    completedSeries: 1,
    checkpoint: '[{"j":2}]',
    typedCount: null,
    typingErrors: "{}",
  });
  assert.deepEqual(state, { text: "jj ff jf fj", position: 6, errors: { j: 2 } });
  assert.deepEqual(mergePosition({ position: 8, errors: { j: 3 } }, state), {
    position: 8,
    errors: { j: 3 },
  });
});
test("Les dix doigts ont des appuis et les gestes suivent la disposition physique AZERTY", () => {
  for (const side of ["left", "right"])
    for (const key of Object.values(homes[side])) assert.ok(Number.isFinite(keyCenter(key).x));
  assert.deepEqual(guidance("j").presses, [{ side: "right", digit: "index", key: "j" }]);
  assert.deepEqual(guidance("d").presses, [{ side: "left", digit: "middle", key: "d" }]);
  assert.deepEqual(
    guidance("K").presses.map((f) => [f.digit, f.key]),
    [
      ["middle", "k"],
      ["pinky", "shift-l"],
    ],
  );
  assert.deepEqual(
    guidance("€").presses.map((f) => f.key),
    ["e", "altgr"],
  );
  assert.deepEqual(
    guidance("ê").presses.map((f) => f.key),
    ["^"],
  );
  assert.deepEqual(
    guidance("ê", true).presses.map((f) => f.key),
    ["e"],
  );
  assert.deepEqual(
    guidance(" ").presses.map((f) => f.digit),
    ["thumb"],
  );
  assert.equal(guidance("À").presses.length, 0);
});
