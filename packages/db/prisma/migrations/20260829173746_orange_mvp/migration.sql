-- CreateEnum
CREATE TYPE "LifecycleStatus" AS ENUM ('LEAD', 'QUALIFIED', 'CUSTOMER', 'LOST');

-- CreateEnum
CREATE TYPE "CustomerType" AS ENUM ('B2C', 'B2B');

-- CreateEnum
CREATE TYPE "LeadSource" AS ENUM ('WEBSITE', 'WHATSAPP', 'PHONE', 'FACEBOOK', 'INSTAGRAM', 'BOUTIQUE', 'TERRAIN', 'REFERRAL', 'CAMPAIGN', 'OTHER');

-- CreateEnum
CREATE TYPE "QualificationNeed" AS ENUM ('INTERNET', 'MOBILE', 'BOX');

-- CreateEnum
CREATE TYPE "ProductInterest" AS ENUM ('FIBRE', 'ADSL', 'DAR_BOX', 'FORFAIT_MOBILE', 'FLOTTE_MOBILE', 'LIGNE_FIXE');

-- CreateEnum
CREATE TYPE "Eligibility" AS ENUM ('FIBRE', 'ADSL', 'BOX_4G', 'NOT_ELIGIBLE');

-- AlterTable
ALTER TABLE "contact" ADD COLUMN     "customerType" "CustomerType",
ADD COLUMN     "leadSource" "LeadSource",
ADD COLUMN     "lifecycleStatus" "LifecycleStatus" NOT NULL DEFAULT 'LEAD',
ADD COLUMN     "phoneE164" TEXT;

-- CreateTable
CREATE TABLE "qualification" (
    "id" TEXT NOT NULL,
    "contactId" TEXT NOT NULL,
    "dealId" TEXT,
    "customerType" "CustomerType" NOT NULL,
    "need" "QualificationNeed",
    "productInterest" "ProductInterest",
    "address" TEXT,
    "city" TEXT,
    "urgency" TEXT,
    "currentProvider" TEXT,
    "budgetMad" INTEGER,
    "intent" TEXT,
    "notes" TEXT,
    "eligibility" "Eligibility",
    "score" INTEGER,
    "scoreSource" TEXT,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "qualification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "qualification_dealId_key" ON "qualification"("dealId");

-- CreateIndex
CREATE INDEX "qualification_contactId_createdAt_idx" ON "qualification"("contactId", "createdAt");

-- CreateIndex
CREATE INDEX "contact_phoneE164_idx" ON "contact"("phoneE164");

-- CreateIndex
CREATE INDEX "contact_lifecycleStatus_idx" ON "contact"("lifecycleStatus");

-- AddForeignKey
ALTER TABLE "qualification" ADD CONSTRAINT "qualification_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "contact"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "qualification" ADD CONSTRAINT "qualification_dealId_fkey" FOREIGN KEY ("dealId") REFERENCES "deal"("id") ON DELETE SET NULL ON UPDATE CASCADE;
