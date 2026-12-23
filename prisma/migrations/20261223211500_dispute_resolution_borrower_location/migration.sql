-- AlterTable
ALTER TABLE "Transaction" ADD COLUMN "borrowerLastLatitude" REAL;
ALTER TABLE "Transaction" ADD COLUMN "borrowerLastLongitude" REAL;
ALTER TABLE "Transaction" ADD COLUMN "borrowerLastLocationAt" DATETIME;

-- AlterTable
ALTER TABLE "Dispute" ADD COLUMN "previousTransactionStatus" TEXT;
ALTER TABLE "Dispute" ADD COLUMN "resolutionAction" TEXT;
