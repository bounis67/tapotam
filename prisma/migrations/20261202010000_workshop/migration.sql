ALTER TABLE "User" ADD COLUMN "emailVerifiedAt" DATETIME;
ALTER TABLE "User" ADD COLUMN "sessionVersion" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "LessonAttempt" ADD COLUMN "thirdLine" TEXT;
ALTER TABLE "LessonAttempt" ADD COLUMN "completedSeries" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "LessonAttempt" ADD COLUMN "checkpoint" TEXT NOT NULL DEFAULT '[]';
CREATE TABLE "AccountToken" (
  "id" TEXT NOT NULL PRIMARY KEY, "userId" TEXT NOT NULL, "purpose" TEXT NOT NULL,
  "digest" TEXT NOT NULL, "destination" TEXT NOT NULL, "version" INTEGER NOT NULL,
  "expiresAt" DATETIME NOT NULL,
  CONSTRAINT "AccountToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "AccountToken_digest_key" ON "AccountToken"("digest");
CREATE UNIQUE INDEX "AccountToken_userId_purpose_key" ON "AccountToken"("userId","purpose");
CREATE INDEX "AccountToken_expiresAt_idx" ON "AccountToken"("expiresAt");
