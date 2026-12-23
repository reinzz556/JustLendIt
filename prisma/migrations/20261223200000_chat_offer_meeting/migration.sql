-- AlterTable
ALTER TABLE "Notification" ADD COLUMN "link" TEXT;

-- AlterTable
ALTER TABLE "QuestClaim" ADD COLUMN "rejectionReason" TEXT;
ALTER TABLE "QuestClaim" ADD COLUMN "meetingPlace" TEXT;
ALTER TABLE "QuestClaim" ADD COLUMN "meetingNote" TEXT;
ALTER TABLE "QuestClaim" ADD COLUMN "meetingLatitude" REAL;
ALTER TABLE "QuestClaim" ADD COLUMN "meetingLongitude" REAL;
ALTER TABLE "QuestClaim" ADD COLUMN "meetingProposedById" TEXT;
ALTER TABLE "QuestClaim" ADD COLUMN "meetingStatus" TEXT NOT NULL DEFAULT 'NONE';
ALTER TABLE "QuestClaim" ADD COLUMN "meetingProposedAt" DATETIME;
ALTER TABLE "QuestClaim" ADD COLUMN "meetingAgreedAt" DATETIME;

-- DropIndex
DROP INDEX "QuestClaim_questId_key";

-- CreateTable
CREATE TABLE "ChatMessage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "claimId" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'TEXT',
    "body" TEXT,
    "filePath" TEXT,
    "fileName" TEXT,
    "mimeType" TEXT,
    "fileSize" INTEGER,
    "durationMs" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ChatMessage_claimId_fkey" FOREIGN KEY ("claimId") REFERENCES "QuestClaim" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "QuestClaim_questId_claimedAt_idx" ON "QuestClaim"("questId", "claimedAt");

-- CreateIndex
CREATE INDEX "ChatMessage_claimId_createdAt_idx" ON "ChatMessage"("claimId", "createdAt");
