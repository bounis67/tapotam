import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

const migration = (folder) =>
  readFileSync(new URL("../prisma/migrations/" + folder + "/migration.sql", import.meta.url), "utf8");

test("Les migrations conservent les comptes, les acquis et les anciennes séances à deux séries", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec("PRAGMA foreign_keys=ON");
    db.exec(migration("20261202000000_learning"));
    db.prepare("INSERT INTO User(id,email,passwordHash) VALUES (?,?,?)").run(
      "ancien",
      "ancien@example.invalid",
      "test-only",
    );
    db.prepare(
      "INSERT INTO LessonProgress(userId,lessonId,lastAccuracy,reviewCount,learnedAt) VALUES (?,?,?,?,?)",
    ).run("ancien", "les-chiffres", 96, 2, "2026-01-03T00:00:00Z");
    db.prepare(
      "INSERT INTO LessonAttempt(id,userId,lessonId,kind,reviewCount,firstLine,secondLine) VALUES (?,?,?,?,?,?,?)",
    ).run("ancienne-serie", "ancien", "les-chiffres", "practice", 2, "12 34", "56 78");
    db.exec(migration("20261202010000_workshop"));
    db.exec(migration("20261202011000_mail_delivery"));
    db.prepare("INSERT INTO LessonProgress(userId,lessonId,lastAccuracy,reviewCount) VALUES (?,?,?,?)").run(
      "ancien",
      "les-reperes",
      74,
      0,
    );
    db.prepare(
      "INSERT INTO LessonAttempt(id,userId,lessonId,kind,reviewCount,firstLine,secondLine,finishedAt,accuracy,mistakes) VALUES (?,?,?,?,?,?,?,?,?,?)",
    ).run(
      "terminee",
      "ancien",
      "les-reperes",
      "initial",
      0,
      "jj ff",
      "jf fj",
      "2026-12-01T14:00:00.000+00:00",
      74,
      4,
    );
    db.exec(migration("20261204000000_continuous_lessons"));
    db.exec(migration("20261205000000_reader_and_restarts"));
    const restored = db
      .prepare("SELECT learnedAt,nextReviewAt FROM LessonProgress WHERE lessonId='les-reperes'")
      .get();
    assert.ok(restored.learnedAt);
    assert.match(restored.nextReviewAt, /^2026-12-04/);
    assert.equal(
      db.prepare("SELECT finishedAt FROM LessonAttempt WHERE id='ancienne-serie'").get().finishedAt,
      null,
    );
    const user = db
      .prepare("SELECT passwordHash,emailVerifiedAt,sessionVersion FROM User WHERE id='ancien'")
      .get();
    assert.equal(user.passwordHash, "test-only");
    assert.equal(user.emailVerifiedAt, null);
    assert.equal(user.sessionVersion, 0);
    assert.equal(
      db.prepare("SELECT reviewCount FROM LessonProgress WHERE lessonId='les-chiffres'").get().reviewCount,
      2,
    );
    const attempt = db.prepare("SELECT thirdLine,completedSeries,checkpoint FROM LessonAttempt").get();
    assert.equal(attempt.thirdLine, null);
    assert.equal(attempt.completedSeries, 0);
    assert.deepEqual(JSON.parse(attempt.checkpoint), []);
  } finally {
    db.close();
  }
});
