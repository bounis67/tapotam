ALTER TABLE "LessonAttempt" ADD COLUMN "replacedBy" TEXT;

CREATE TABLE "BookBookmark" (
  "userId" TEXT NOT NULL,
  "bookId" TEXT NOT NULL,
  "position" INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY ("userId", "bookId"),
  FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
