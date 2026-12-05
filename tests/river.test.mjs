import assert from "node:assert/strict";
import test from "node:test";
import { crossStone, nextRiverPath, riverKeys, stoneCount } from "../src/features/play/river-rules.ts";

test("Une traversée utilise les touches apprises et propose un autre ordre au prochain départ", () => {
  assert.equal(riverKeys([]), "fj");
  assert.equal(riverKeys(["dk", "j D", "é e\u0301", "@_+€"]), "fjdké@_+€");
  for (const known of ["fj", "fjdk", "fjdkéàç@_+123"]) {
    const path = nextRiverPath(known, "", () => .35);
    assert.equal(path.length, stoneCount);
    assert.ok([...path].every((letter) => known.includes(letter)));
    assert.equal(new Set(path).size, Math.min(known.length, 4));
    assert.doesNotMatch(path, /(.)\1\1/u);
    assert.notEqual(nextRiverPath(known, path, () => .35), path);
  }
});

test("Une erreur laisse Tapotam sur place et coûte un seul premier essai par pierre", () => {
  const start = { path: "féj", position: 0, missed: [], wrong: "" };
  const wrong = crossStone(start, "kk");
  assert.deepEqual(wrong, { ...start, missed: [0], wrong: "k" });
  assert.deepEqual(start.missed, []);
  const half = crossStone(wrong, "F");
  assert.deepEqual(half, { ...start, position: 1, missed: [0], wrong: "" });
  const finish = crossStone(half, "e\u0301Jk");
  assert.deepEqual(finish, { ...start, position: 3, missed: [0], wrong: "" });
  assert.deepEqual(crossStone(finish, "ffff"), finish);
});
