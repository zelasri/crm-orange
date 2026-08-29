-- CreateEnum
CREATE TYPE "SubscriptionDocumentType" AS ENUM ('CIN_RECTO', 'CIN_VERSO', 'RIB', 'REGISTRE_COMMERCE', 'ICE_ATTESTATION', 'CONTRACT_SIGNED', 'OTHER');

-- CreateEnum
CREATE TYPE "SubscriptionDocumentStatus" AS ENUM ('REQUIRED', 'RECEIVED', 'VALIDATED', 'REJECTED');

-- CreateTable
CREATE TABLE "subscriptionDocument" (
    "id" TEXT NOT NULL,
    "dealId" TEXT NOT NULL,
    "type" "SubscriptionDocumentType" NOT NULL,
    "status" "SubscriptionDocumentStatus" NOT NULL DEFAULT 'REQUIRED',
    "fileUrl" TEXT,
    "rejectedReason" TEXT,
    "validatedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subscriptionDocument_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "subscriptionDocument_status_idx" ON "subscriptionDocument"("status");

-- CreateIndex
CREATE UNIQUE INDEX "subscriptionDocument_dealId_type_key" ON "subscriptionDocument"("dealId", "type");

-- AddForeignKey
ALTER TABLE "subscriptionDocument" ADD CONSTRAINT "subscriptionDocument_dealId_fkey" FOREIGN KEY ("dealId") REFERENCES "deal"("id") ON DELETE CASCADE ON UPDATE CASCADE;
