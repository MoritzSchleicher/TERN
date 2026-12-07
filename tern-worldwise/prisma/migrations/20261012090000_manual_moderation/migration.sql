-- Additive migration: retains all existing submissions, questions and statuses.
ALTER TABLE "QuestionSubmission" ADD COLUMN "draft" JSONB, ADD COLUMN "revision" INTEGER NOT NULL DEFAULT 0, ADD COLUMN "submissionKey" TEXT, ADD COLUMN "payloadHash" TEXT, ADD COLUMN "duplicateOf" TEXT, ADD COLUMN "privacyVersion" TEXT;
CREATE UNIQUE INDEX "QuestionSubmission_submissionKey_key" ON "QuestionSubmission"("submissionKey");
CREATE TABLE "AdminSession" ("tokenHash" TEXT PRIMARY KEY, "adminName" TEXT NOT NULL, "credentialVersion" TEXT NOT NULL, "expiresAt" TIMESTAMP(3) NOT NULL);
CREATE INDEX "AdminSession_expiresAt_idx" ON "AdminSession"("expiresAt");
CREATE TABLE "RateBucket" ("key" TEXT PRIMARY KEY, "count" INTEGER NOT NULL, "expiresAt" TIMESTAMP(3) NOT NULL);
CREATE INDEX "RateBucket_expiresAt_idx" ON "RateBucket"("expiresAt");
CREATE TABLE "AdminNotification" ("id" TEXT PRIMARY KEY, "submissionId" TEXT NOT NULL REFERENCES "QuestionSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE, "status" TEXT NOT NULL DEFAULT 'pending', "attempts" INTEGER NOT NULL DEFAULT 0, "nextAttemptAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "leaseUntil" TIMESTAMP(3), "leaseToken" TEXT, "sentAt" TIMESTAMP(3), "lastError" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE UNIQUE INDEX "AdminNotification_submissionId_key" ON "AdminNotification"("submissionId");
CREATE INDEX "AdminNotification_status_nextAttemptAt_idx" ON "AdminNotification"("status", "nextAttemptAt");
CREATE TABLE "ModerationEvent" ("id" TEXT PRIMARY KEY, "submissionId" TEXT NOT NULL REFERENCES "QuestionSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE, "actor" TEXT NOT NULL, "action" TEXT NOT NULL, "reason" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);
