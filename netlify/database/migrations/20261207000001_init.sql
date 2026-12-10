-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "DisclosureCategory" AS ENUM ('ABYIP', 'CBYDP', 'BUDGET', 'RESOLUTION', 'PROCUREMENT', 'MEETING_MINUTES', 'PROFILING', 'PROJECT_REPORT', 'AUDIT');

-- CreateEnum
CREATE TYPE "DisclosureStatus" AS ENUM ('PUBLISHED', 'DRAFT', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "TransactionType" AS ENUM ('EXPENSE', 'ALLOCATION');

-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('PLANNED', 'ONGOING', 'COMPLETED', 'DELAYED');

-- CreateEnum
CREATE TYPE "ProgramCategory" AS ENUM ('SPORTS', 'EDUCATION', 'HEALTH', 'ENVIRONMENT', 'CIVIC', 'LIVELIHOOD', 'AID');

-- CreateEnum
CREATE TYPE "ProgramStatus" AS ENUM ('UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "FeedbackCategory" AS ENUM ('PROJECTS', 'BUDGET', 'PROGRAMS', 'OTHER', 'SUGGESTION', 'CONCERN', 'INQUIRY', 'APPRECIATION');

-- CreateEnum
CREATE TYPE "FeedbackStatus" AS ENUM ('PENDING', 'IN_REVIEW', 'RESPONDED', 'RESOLVED');

-- CreateEnum
CREATE TYPE "AdminRole" AS ENUM ('SK_CHAIRPERSON', 'SK_TREASURER', 'SK_SECRETARY', 'ADMIN');

-- CreateTable
CREATE TABLE "Disclosure" (
    "id" SERIAL NOT NULL,
    "referenceCode" VARCHAR(64) NOT NULL,
    "titleEn" VARCHAR(255) NOT NULL,
    "titleFil" VARCHAR(255) NOT NULL,
    "summaryEn" TEXT NOT NULL,
    "summaryFil" TEXT NOT NULL,
    "bodyEn" TEXT NOT NULL,
    "bodyFil" TEXT NOT NULL,
    "category" "DisclosureCategory" NOT NULL,
    "fiscalYear" INTEGER NOT NULL DEFAULT 2026,
    "quarter" VARCHAR(16) NOT NULL DEFAULT 'Q1',
    "fileUrl" VARCHAR(512),
    "fileName" VARCHAR(255),
    "fileSize" VARCHAR(64),
    "verified" BOOLEAN NOT NULL DEFAULT true,
    "verifiedBy" VARCHAR(128),
    "verifiedAt" TIMESTAMP(3),
    "status" "DisclosureStatus" NOT NULL DEFAULT 'PUBLISHED',
    "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Disclosure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BudgetAllocation" (
    "id" SERIAL NOT NULL,
    "fiscalYear" INTEGER NOT NULL DEFAULT 2026,
    "category" VARCHAR(120) NOT NULL,
    "allocatedAmount" DOUBLE PRECISION NOT NULL,
    "utilizedAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "colorHex" VARCHAR(16),
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BudgetAllocation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BudgetTransaction" (
    "id" SERIAL NOT NULL,
    "allocationId" INTEGER NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "vendor" VARCHAR(255) NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "type" "TransactionType" NOT NULL DEFAULT 'EXPENSE',
    "referenceNo" VARCHAR(64) NOT NULL,
    "transactionDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BudgetTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Project" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "titleFil" VARCHAR(255),
    "description" TEXT NOT NULL,
    "category" VARCHAR(100) NOT NULL,
    "location" VARCHAR(255) NOT NULL,
    "status" "ProjectStatus" NOT NULL DEFAULT 'ONGOING',
    "progress" INTEGER NOT NULL DEFAULT 0,
    "budget" DOUBLE PRECISION NOT NULL,
    "spent" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "startDate" TIMESTAMP(3),
    "targetEndDate" TIMESTAMP(3),
    "leadOfficial" VARCHAR(128) NOT NULL,
    "imageUrl" VARCHAR(512),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Program" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "titleFil" VARCHAR(255),
    "description" TEXT NOT NULL,
    "category" "ProgramCategory" NOT NULL,
    "eventDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3),
    "timeLabel" VARCHAR(64) NOT NULL,
    "location" VARCHAR(255) NOT NULL,
    "organizer" VARCHAR(128) NOT NULL,
    "capacity" INTEGER,
    "registeredCount" INTEGER NOT NULL DEFAULT 0,
    "status" "ProgramStatus" NOT NULL DEFAULT 'UPCOMING',
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Program_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "YouthFeedback" (
    "id" SERIAL NOT NULL,
    "trackingCode" VARCHAR(32) NOT NULL,
    "authorName" VARCHAR(128) NOT NULL DEFAULT 'Anonymous Youth',
    "authorEmail" VARCHAR(191),
    "purok" VARCHAR(64),
    "category" "FeedbackCategory" NOT NULL DEFAULT 'SUGGESTION',
    "subject" VARCHAR(255) NOT NULL,
    "message" TEXT NOT NULL,
    "status" "FeedbackStatus" NOT NULL DEFAULT 'PENDING',
    "adminResponse" TEXT,
    "respondedBy" VARCHAR(128),
    "respondedAt" TIMESTAMP(3),
    "isPublic" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "YouthFeedback_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminUser" (
    "id" SERIAL NOT NULL,
    "email" VARCHAR(191) NOT NULL,
    "name" VARCHAR(128) NOT NULL,
    "role" "AdminRole" NOT NULL DEFAULT 'SK_CHAIRPERSON',
    "passwordHash" VARCHAR(255) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Disclosure_referenceCode_key" ON "Disclosure"("referenceCode");

-- CreateIndex
CREATE INDEX "Disclosure_category_idx" ON "Disclosure"("category");

-- CreateIndex
CREATE INDEX "Disclosure_fiscalYear_quarter_idx" ON "Disclosure"("fiscalYear", "quarter");

-- CreateIndex
CREATE INDEX "Disclosure_status_publishedAt_idx" ON "Disclosure"("status", "publishedAt");

-- CreateIndex
CREATE INDEX "BudgetAllocation_fiscalYear_idx" ON "BudgetAllocation"("fiscalYear");

-- CreateIndex
CREATE UNIQUE INDEX "BudgetAllocation_fiscalYear_category_key" ON "BudgetAllocation"("fiscalYear", "category");

-- CreateIndex
CREATE UNIQUE INDEX "BudgetTransaction_referenceNo_key" ON "BudgetTransaction"("referenceNo");

-- CreateIndex
CREATE INDEX "BudgetTransaction_allocationId_idx" ON "BudgetTransaction"("allocationId");

-- CreateIndex
CREATE INDEX "BudgetTransaction_transactionDate_idx" ON "BudgetTransaction"("transactionDate");

-- CreateIndex
CREATE INDEX "Project_status_idx" ON "Project"("status");

-- CreateIndex
CREATE INDEX "Project_category_idx" ON "Project"("category");

-- CreateIndex
CREATE INDEX "Program_eventDate_idx" ON "Program"("eventDate");

-- CreateIndex
CREATE INDEX "Program_category_idx" ON "Program"("category");

-- CreateIndex
CREATE INDEX "Program_status_idx" ON "Program"("status");

-- CreateIndex
CREATE UNIQUE INDEX "YouthFeedback_trackingCode_key" ON "YouthFeedback"("trackingCode");

-- CreateIndex
CREATE INDEX "YouthFeedback_status_idx" ON "YouthFeedback"("status");

-- CreateIndex
CREATE INDEX "YouthFeedback_category_idx" ON "YouthFeedback"("category");

-- CreateIndex
CREATE INDEX "YouthFeedback_isPublic_createdAt_idx" ON "YouthFeedback"("isPublic", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "AdminUser_email_key" ON "AdminUser"("email");

-- AddForeignKey
ALTER TABLE "BudgetTransaction" ADD CONSTRAINT "BudgetTransaction_allocationId_fkey" FOREIGN KEY ("allocationId") REFERENCES "BudgetAllocation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

