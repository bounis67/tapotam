ALTER TABLE "LessonAttempt" ADD COLUMN "typedCount" INTEGER;
ALTER TABLE "LessonAttempt" ADD COLUMN "typingErrors" TEXT NOT NULL DEFAULT '{}';
ALTER TABLE "LessonAttempt" ADD COLUMN "saveVersion" INTEGER NOT NULL DEFAULT 0;

-- A full first pass now unlocks the following lesson, including an earlier
-- completion below the old precision threshold. Partial attempts stay partial.
WITH first_finishes AS (
  SELECT "userId", "lessonId", MIN("finishedAt") AS finished
  FROM "LessonAttempt"
  WHERE "kind" = 'initial' AND "finishedAt" IS NOT NULL
  GROUP BY "userId", "lessonId"
)
UPDATE "LessonProgress" AS p SET
  "learnedAt" = f.finished,
  "nextReviewAt" = CASE WHEN typeof(f.finished) IN ('integer', 'real')
    THEN strftime('%Y-%m-%dT00:00:00.000+00:00', f.finished / 1000.0, 'unixepoch', '+3 days')
    ELSE strftime('%Y-%m-%dT00:00:00.000+00:00', f.finished, '+3 days') END
FROM first_finishes AS f
WHERE p."userId" = f."userId" AND p."lessonId" = f."lessonId" AND p."learnedAt" IS NULL;
