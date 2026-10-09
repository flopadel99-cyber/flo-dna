/*
  Warnings:

  - You are about to drop the column `balanceChange` on the `flo_optimisations` table. All the data in the column will be lost.
  - You are about to drop the column `foamChange` on the `flo_optimisations` table. All the data in the column will be lost.
  - You are about to drop the column `handleChange` on the `flo_optimisations` table. All the data in the column will be lost.
  - You are about to drop the column `holesChange` on the `flo_optimisations` table. All the data in the column will be lost.
  - You are about to drop the column `internalChange` on the `flo_optimisations` table. All the data in the column will be lost.
  - You are about to drop the column `mouldChange` on the `flo_optimisations` table. All the data in the column will be lost.
  - You are about to drop the column `surfaceChange` on the `flo_optimisations` table. All the data in the column will be lost.
  - You are about to drop the column `textureChange` on the `flo_optimisations` table. All the data in the column will be lost.
  - You are about to drop the column `weightChange` on the `flo_optimisations` table. All the data in the column will be lost.
  - Added the required column `dnaTestId` to the `flo_optimisations` table without a default value. This is not possible if the table is not empty.
  - Added the required column `mode` to the `flo_optimisations` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `flo_optimisations` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "OptimisationMode" AS ENUM ('DNA_GUIDED', 'SCRATCH', 'POST_PLAY');

-- CreateEnum
CREATE TYPE "OptimisationStatus" AS ENUM ('IN_PROGRESS', 'COMPLETED', 'CANCELLED');

-- DropForeignKey
ALTER TABLE "flo_optimisations" DROP CONSTRAINT "flo_optimisations_playTestId_fkey";

-- AlterTable
ALTER TABLE "flo_optimisations" DROP COLUMN "balanceChange",
DROP COLUMN "foamChange",
DROP COLUMN "handleChange",
DROP COLUMN "holesChange",
DROP COLUMN "internalChange",
DROP COLUMN "mouldChange",
DROP COLUMN "surfaceChange",
DROP COLUMN "textureChange",
DROP COLUMN "weightChange",
ADD COLUMN     "completedAt" TIMESTAMP(3),
ADD COLUMN     "dnaTestId" TEXT NOT NULL,
ADD COLUMN     "finalBalance" TEXT,
ADD COLUMN     "finalFoam" TEXT,
ADD COLUMN     "finalHandle" TEXT,
ADD COLUMN     "finalHoles" INTEGER,
ADD COLUMN     "finalInternalTechnology" TEXT,
ADD COLUMN     "finalMould" TEXT,
ADD COLUMN     "finalSurface" TEXT,
ADD COLUMN     "finalTexture" TEXT,
ADD COLUMN     "finalWeight" TEXT,
ADD COLUMN     "mode" "OptimisationMode" NOT NULL,
ADD COLUMN     "sourceRecommendationId" TEXT,
ADD COLUMN     "startingBalance" TEXT,
ADD COLUMN     "startingFoam" TEXT,
ADD COLUMN     "startingHandle" TEXT,
ADD COLUMN     "startingHoles" INTEGER,
ADD COLUMN     "startingInternalTechnology" TEXT,
ADD COLUMN     "startingMould" TEXT,
ADD COLUMN     "startingSurface" TEXT,
ADD COLUMN     "startingTexture" TEXT,
ADD COLUMN     "startingWeight" TEXT,
ADD COLUMN     "status" "OptimisationStatus" NOT NULL DEFAULT 'IN_PROGRESS',
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "playTestId" DROP NOT NULL,
ALTER COLUMN "sourceBuildId" DROP NOT NULL,
ALTER COLUMN "optimisationEngineVersion" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "flo_optimisations_dnaTestId_idx" ON "flo_optimisations"("dnaTestId");

-- CreateIndex
CREATE INDEX "flo_optimisations_sourceRecommendationId_idx" ON "flo_optimisations"("sourceRecommendationId");

-- CreateIndex
CREATE INDEX "flo_optimisations_mode_idx" ON "flo_optimisations"("mode");

-- CreateIndex
CREATE INDEX "flo_optimisations_status_idx" ON "flo_optimisations"("status");

-- AddForeignKey
ALTER TABLE "flo_optimisations" ADD CONSTRAINT "flo_optimisations_dnaTestId_fkey" FOREIGN KEY ("dnaTestId") REFERENCES "flo_dna_tests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flo_optimisations" ADD CONSTRAINT "flo_optimisations_sourceRecommendationId_fkey" FOREIGN KEY ("sourceRecommendationId") REFERENCES "flo_recommendations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flo_optimisations" ADD CONSTRAINT "flo_optimisations_playTestId_fkey" FOREIGN KEY ("playTestId") REFERENCES "flo_play_tests"("id") ON DELETE SET NULL ON UPDATE CASCADE;
