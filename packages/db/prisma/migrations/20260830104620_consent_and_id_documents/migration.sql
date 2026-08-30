-- CreateEnum
CREATE TYPE "LeadTemperature" AS ENUM ('HOT', 'WARM', 'COLD');

-- CreateEnum
CREATE TYPE "ConsentPurpose" AS ENUM ('DATA_PROCESSING', 'ID_DOCUMENT', 'EMAIL_MARKETING', 'SMS_MARKETING', 'WHATSAPP');

-- DropIndex
DROP INDEX "subscriptionDocument_dealId_type_key";

-- AlterTable
ALTER TABLE "qualification" ADD COLUMN     "qualified" BOOLEAN,
ADD COLUMN     "temperature" "LeadTemperature";

-- AlterTable
ALTER TABLE "subscriptionDocument" ADD COLUMN     "contactId" TEXT,
ADD COLUMN     "extractedAt" TIMESTAMP(3),
ADD COLUMN     "extractedData" JSONB,
ADD COLUMN     "extractionSource" TEXT,
ADD COLUMN     "fileData" BYTEA,
ADD COLUMN     "fileMimeType" TEXT,
ADD COLUMN     "fileSizeBytes" INTEGER,
ALTER COLUMN "dealId" DROP NOT NULL;

-- CreateTable
CREATE TABLE "contactConsent" (
    "id" TEXT NOT NULL,
    "contactId" TEXT NOT NULL,
    "purpose" "ConsentPurpose" NOT NULL,
    "grantedAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "source" TEXT NOT NULL,
    "evidence" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "contactConsent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "contactConsent_purpose_grantedAt_idx" ON "contactConsent"("purpose", "grantedAt");

-- CreateIndex
CREATE UNIQUE INDEX "contactConsent_contactId_purpose_key" ON "contactConsent"("contactId", "purpose");

-- CreateIndex
CREATE INDEX "subscriptionDocument_dealId_type_idx" ON "subscriptionDocument"("dealId", "type");

-- CreateIndex
CREATE INDEX "subscriptionDocument_contactId_type_idx" ON "subscriptionDocument"("contactId", "type");

-- AddForeignKey
ALTER TABLE "subscriptionDocument" ADD CONSTRAINT "subscriptionDocument_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "contact"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contactConsent" ADD CONSTRAINT "contactConsent_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "contact"("id") ON DELETE CASCADE ON UPDATE CASCADE;
