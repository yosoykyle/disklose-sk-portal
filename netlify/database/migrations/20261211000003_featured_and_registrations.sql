-- Add Disclosure.isFeatured flag and ProgramRegistration table (Idempotent)

ALTER TABLE "Disclosure"
ADD COLUMN IF NOT EXISTS "isFeatured" BOOLEAN NOT NULL DEFAULT false;

UPDATE "Disclosure"
SET "isFeatured" = true
WHERE "id" = (
  SELECT "id"
  FROM "Disclosure"
  WHERE "status" = 'PUBLISHED' AND "category" = 'ABYIP'
  ORDER BY "publishedAt" DESC, "id" DESC
  LIMIT 1
)
AND NOT EXISTS (
  SELECT 1 FROM "Disclosure" WHERE "isFeatured" = true
);

CREATE TABLE IF NOT EXISTS "ProgramRegistration" (
    "id" SERIAL NOT NULL,
    "programId" INTEGER NOT NULL,
    "fullName" VARCHAR(128) NOT NULL,
    "age" INTEGER NOT NULL,
    "purok" VARCHAR(64) NOT NULL,
    "contactEmail" VARCHAR(191),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProgramRegistration_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ProgramRegistration_programId_fkey" FOREIGN KEY ("programId") REFERENCES "Program"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "ProgramRegistration_programId_createdAt_idx"
ON "ProgramRegistration"("programId", "createdAt");
