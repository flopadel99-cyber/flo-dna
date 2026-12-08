-- CreateEnum
CREATE TYPE "ConfiguratorBuildStatus" AS ENUM ('DRAFT', 'SAVED', 'READY_TO_ORDER', 'ORDERED', 'CANCELLED');

-- CreateTable
CREATE TABLE "flo_configurator_builds" (
    "id" TEXT NOT NULL,
    "buildCode" TEXT NOT NULL,
    "playerId" TEXT NOT NULL,
    "dnaTestId" TEXT,
    "sourceRecommendationId" TEXT,
    "recommendationType" "RecommendationType",
    "status" "ConfiguratorBuildStatus" NOT NULL DEFAULT 'DRAFT',
    "configuratorVersion" TEXT NOT NULL,
    "mould" TEXT,
    "surface" TEXT,
    "foam" TEXT,
    "internalTechnology" TEXT,
    "texture" TEXT,
    "holes" INTEGER,
    "weight" TEXT,
    "balance" TEXT,
    "handle" TEXT,
    "finish" TEXT,
    "designData" JSONB,
    "selectedOptions" JSONB,
    "recommendationSnapshot" JSONB,
    "configurationSnapshot" JSONB,
    "shopifyCustomerId" TEXT,
    "shopifyOrderId" TEXT,
    "shopifyLineItemId" TEXT,
    "orderedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "flo_configurator_builds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flo_configurator_options" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "assetKey" TEXT,
    "visualData" JSONB,
    "compatibilityRules" JSONB,
    "productionData" JSONB,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "flo_configurator_options_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "flo_configurator_builds_buildCode_key" ON "flo_configurator_builds"("buildCode");

-- CreateIndex
CREATE INDEX "flo_configurator_builds_playerId_idx" ON "flo_configurator_builds"("playerId");

-- CreateIndex
CREATE INDEX "flo_configurator_builds_dnaTestId_idx" ON "flo_configurator_builds"("dnaTestId");

-- CreateIndex
CREATE INDEX "flo_configurator_builds_sourceRecommendationId_idx" ON "flo_configurator_builds"("sourceRecommendationId");

-- CreateIndex
CREATE INDEX "flo_configurator_builds_status_idx" ON "flo_configurator_builds"("status");

-- CreateIndex
CREATE INDEX "flo_configurator_builds_shopifyOrderId_idx" ON "flo_configurator_builds"("shopifyOrderId");

-- CreateIndex
CREATE UNIQUE INDEX "flo_configurator_options_code_key" ON "flo_configurator_options"("code");

-- CreateIndex
CREATE INDEX "flo_configurator_options_category_idx" ON "flo_configurator_options"("category");

-- CreateIndex
CREATE INDEX "flo_configurator_options_active_idx" ON "flo_configurator_options"("active");

-- CreateIndex
CREATE INDEX "flo_configurator_options_category_displayOrder_idx" ON "flo_configurator_options"("category", "displayOrder");

-- CreateIndex
CREATE UNIQUE INDEX "flo_configurator_options_category_name_key" ON "flo_configurator_options"("category", "name");

-- AddForeignKey
ALTER TABLE "flo_configurator_builds" ADD CONSTRAINT "flo_configurator_builds_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "flo_players"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flo_configurator_builds" ADD CONSTRAINT "flo_configurator_builds_dnaTestId_fkey" FOREIGN KEY ("dnaTestId") REFERENCES "flo_dna_tests"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flo_configurator_builds" ADD CONSTRAINT "flo_configurator_builds_sourceRecommendationId_fkey" FOREIGN KEY ("sourceRecommendationId") REFERENCES "flo_recommendations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
