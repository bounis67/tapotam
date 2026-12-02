DROP INDEX "AccountToken_userId_purpose_key";
ALTER TABLE "AccountToken" ADD COLUMN "issuedAt" DATETIME;
CREATE INDEX "AccountToken_userId_purpose_issuedAt_idx" ON "AccountToken"("userId","purpose","issuedAt");
