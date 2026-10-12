-- CreateEnum
CREATE TYPE "MouldShape" AS ENUM ('ROUND', 'TEARDROP', 'DIAMOND');

-- CreateEnum
CREATE TYPE "MeasurementStatus" AS ENUM ('PARTIAL', 'MEASURED', 'VERIFIED');

-- AlterTable
ALTER TABLE "flo_dna_tests" ADD COLUMN     "preferredShapes" "MouldShape"[] DEFAULT ARRAY[]::"MouldShape"[];

-- CreateTable
CREATE TABLE "flo_moulds" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "shape" "MouldShape" NOT NULL,
    "balancePointMm" DOUBLE PRECISION,
    "faceLengthMm" DOUBLE PRECISION,
    "faceWidthMm" DOUBLE PRECISION,
    "gripLengthMm" DOUBLE PRECISION,
    "totalLengthMm" DOUBLE PRECISION,
    "measurementStatus" "MeasurementStatus" NOT NULL DEFAULT 'PARTIAL',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "flo_moulds_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "flo_moulds_code_key" ON "flo_moulds"("code");

-- CreateIndex
CREATE UNIQUE INDEX "flo_moulds_name_key" ON "flo_moulds"("name");

-- CreateIndex
CREATE INDEX "flo_moulds_shape_idx" ON "flo_moulds"("shape");

-- CreateIndex
CREATE INDEX "flo_moulds_measurementStatus_idx" ON "flo_moulds"("measurementStatus");

-- CreateIndex
CREATE INDEX "flo_moulds_active_idx" ON "flo_moulds"("active");

