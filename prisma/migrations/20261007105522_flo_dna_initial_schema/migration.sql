-- CreateEnum
CREATE TYPE "DNATestStatus" AS ENUM ('IN_PROGRESS', 'COMPLETED', 'V1_RECOMMENDED', 'V1_CONFIRMED', 'V1_MANUFACTURED', 'V1_TESTING', 'OPTIMISATION_STARTED', 'V2_RECOMMENDED', 'V2_MANUFACTURED', 'V2_VALIDATED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "EngineRunType" AS ENUM ('ORIGINAL', 'RESEARCH_RERUN');

-- CreateEnum
CREATE TYPE "RecommendationType" AS ENUM ('BEST_MATCH', 'MORE_CONTROL', 'MORE_ATTACK');

-- CreateEnum
CREATE TYPE "BuildStatus" AS ENUM ('PLANNED', 'CONFIRMED', 'IN_PRODUCTION', 'MANUFACTURED', 'TESTING', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "EngineVersionStatus" AS ENUM ('DRAFT', 'ACTIVE', 'RETIRED');

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "shop" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "isOnline" BOOLEAN NOT NULL DEFAULT false,
    "scope" TEXT,
    "expires" TIMESTAMP(3),
    "accessToken" TEXT NOT NULL,
    "userId" BIGINT,
    "firstName" TEXT,
    "lastName" TEXT,
    "email" TEXT,
    "accountOwner" BOOLEAN NOT NULL DEFAULT false,
    "locale" TEXT,
    "collaborator" BOOLEAN DEFAULT false,
    "emailVerified" BOOLEAN DEFAULT false,
    "refreshToken" TEXT,
    "refreshTokenExpires" TIMESTAMP(3),

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flo_players" (
    "id" TEXT NOT NULL,
    "shopifyCustomerId" TEXT,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "country" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "flo_players_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flo_dna_tests" (
    "id" TEXT NOT NULL,
    "playerId" TEXT NOT NULL,
    "experimentId" TEXT,
    "cohort" TEXT,
    "questionnaireVersion" TEXT NOT NULL,
    "status" "DNATestStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "currentRacket" TEXT,
    "submittedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "flo_dna_tests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flo_dna_responses" (
    "id" TEXT NOT NULL,
    "dnaTestId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "responseValue" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "flo_dna_responses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flo_engine_runs" (
    "id" TEXT NOT NULL,
    "dnaTestId" TEXT NOT NULL,
    "engineVersion" TEXT NOT NULL,
    "questionMatrixVersion" TEXT NOT NULL,
    "componentDnaVersion" TEXT NOT NULL,
    "mouldDnaVersion" TEXT,
    "durabilityModelVersion" TEXT,
    "behaviourRulesVersion" TEXT,
    "alternativeModelVersion" TEXT,
    "runType" "EngineRunType" NOT NULL DEFAULT 'ORIGINAL',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "flo_engine_runs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flo_player_dna" (
    "id" TEXT NOT NULL,
    "engineRunId" TEXT NOT NULL,
    "reboundScore" DOUBLE PRECISION NOT NULL,
    "reboundConfidence" DOUBLE PRECISION NOT NULL,
    "faceStiffnessScore" DOUBLE PRECISION NOT NULL,
    "faceStiffnessConfidence" DOUBLE PRECISION NOT NULL,
    "foamFirmnessScore" DOUBLE PRECISION NOT NULL,
    "foamFirmnessConfidence" DOUBLE PRECISION NOT NULL,
    "forgivenessScore" DOUBLE PRECISION NOT NULL,
    "forgivenessConfidence" DOUBLE PRECISION NOT NULL,
    "manoeuvrabilityScore" DOUBLE PRECISION NOT NULL,
    "manoeuvrabilityConfidence" DOUBLE PRECISION NOT NULL,
    "stabilityScore" DOUBLE PRECISION NOT NULL,
    "stabilityConfidence" DOUBLE PRECISION NOT NULL,
    "powerAssistanceScore" DOUBLE PRECISION NOT NULL,
    "powerAssistanceConfidence" DOUBLE PRECISION NOT NULL,
    "controlScore" DOUBLE PRECISION NOT NULL,
    "controlConfidence" DOUBLE PRECISION NOT NULL,
    "comfortScore" DOUBLE PRECISION NOT NULL,
    "comfortConfidence" DOUBLE PRECISION NOT NULL,
    "spinScore" DOUBLE PRECISION NOT NULL,
    "spinConfidence" DOUBLE PRECISION NOT NULL,
    "behaviourFlags" JSONB,
    "constructionTensions" JSONB,
    "interpretation" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "flo_player_dna_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flo_recommendations" (
    "id" TEXT NOT NULL,
    "engineRunId" TEXT NOT NULL,
    "recommendationType" "RecommendationType" NOT NULL,
    "mould" TEXT,
    "surface" TEXT NOT NULL,
    "foam" TEXT NOT NULL,
    "internalTechnology" TEXT NOT NULL,
    "texture" TEXT NOT NULL,
    "holes" INTEGER NOT NULL,
    "weight" TEXT NOT NULL,
    "balance" TEXT,
    "handle" TEXT,
    "equipmentMatchScore" DOUBLE PRECISION NOT NULL,
    "behaviourModifier" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "durabilityModifier" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "continuityModifier" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "finalScore" DOUBLE PRECISION NOT NULL,
    "rank" INTEGER NOT NULL,
    "reasoning" TEXT,
    "scoreBreakdown" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "flo_recommendations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flo_physical_builds" (
    "id" TEXT NOT NULL,
    "recommendationId" TEXT,
    "optimisationId" TEXT,
    "playerId" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "status" "BuildStatus" NOT NULL DEFAULT 'PLANNED',
    "mould" TEXT,
    "surface" TEXT NOT NULL,
    "foam" TEXT NOT NULL,
    "internalTechnology" TEXT NOT NULL,
    "texture" TEXT NOT NULL,
    "holes" INTEGER NOT NULL,
    "targetWeight" DOUBLE PRECISION,
    "actualWeight" DOUBLE PRECISION,
    "targetBalance" DOUBLE PRECISION,
    "actualBalance" DOUBLE PRECISION,
    "handle" TEXT,
    "manufacturedAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "flo_physical_builds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flo_play_tests" (
    "id" TEXT NOT NULL,
    "buildId" TEXT NOT NULL,
    "hoursPlayed" DOUBLE PRECISION,
    "powerRating" INTEGER,
    "controlRating" INTEGER,
    "spinRating" INTEGER,
    "comfortRating" INTEGER,
    "forgivenessRating" INTEGER,
    "stabilityRating" INTEGER,
    "manoeuvrabilityRating" INTEGER,
    "feelRating" INTEGER,
    "firmnessFeedback" TEXT,
    "weightFeedback" TEXT,
    "balanceFeedback" TEXT,
    "whatWorked" TEXT,
    "whatDidnt" TEXT,
    "desiredChange" TEXT,
    "overallRating" INTEGER,
    "submittedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "flo_play_tests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flo_optimisations" (
    "id" TEXT NOT NULL,
    "playTestId" TEXT NOT NULL,
    "sourceBuildId" TEXT NOT NULL,
    "foamChange" TEXT,
    "surfaceChange" TEXT,
    "internalChange" TEXT,
    "textureChange" TEXT,
    "holesChange" TEXT,
    "weightChange" TEXT,
    "mouldChange" TEXT,
    "balanceChange" TEXT,
    "handleChange" TEXT,
    "reasoning" TEXT,
    "optimisationEngineVersion" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "flo_optimisations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flo_engine_versions" (
    "id" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "questionMatrixVersion" TEXT NOT NULL,
    "componentDnaVersion" TEXT NOT NULL,
    "mouldDnaVersion" TEXT,
    "durabilityModelVersion" TEXT,
    "behaviourRulesVersion" TEXT,
    "alternativeModelVersion" TEXT,
    "status" "EngineVersionStatus" NOT NULL DEFAULT 'DRAFT',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "activatedAt" TIMESTAMP(3),
    "retiredAt" TIMESTAMP(3),

    CONSTRAINT "flo_engine_versions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "flo_players_shopifyCustomerId_key" ON "flo_players"("shopifyCustomerId");

-- CreateIndex
CREATE INDEX "flo_players_email_idx" ON "flo_players"("email");

-- CreateIndex
CREATE UNIQUE INDEX "flo_dna_tests_experimentId_key" ON "flo_dna_tests"("experimentId");

-- CreateIndex
CREATE INDEX "flo_dna_tests_playerId_idx" ON "flo_dna_tests"("playerId");

-- CreateIndex
CREATE INDEX "flo_dna_tests_cohort_idx" ON "flo_dna_tests"("cohort");

-- CreateIndex
CREATE INDEX "flo_dna_tests_status_idx" ON "flo_dna_tests"("status");

-- CreateIndex
CREATE INDEX "flo_dna_responses_dnaTestId_idx" ON "flo_dna_responses"("dnaTestId");

-- CreateIndex
CREATE INDEX "flo_dna_responses_questionId_idx" ON "flo_dna_responses"("questionId");

-- CreateIndex
CREATE UNIQUE INDEX "flo_dna_responses_dnaTestId_questionId_key" ON "flo_dna_responses"("dnaTestId", "questionId");

-- CreateIndex
CREATE INDEX "flo_engine_runs_dnaTestId_idx" ON "flo_engine_runs"("dnaTestId");

-- CreateIndex
CREATE INDEX "flo_engine_runs_engineVersion_idx" ON "flo_engine_runs"("engineVersion");

-- CreateIndex
CREATE INDEX "flo_engine_runs_runType_idx" ON "flo_engine_runs"("runType");

-- CreateIndex
CREATE UNIQUE INDEX "flo_player_dna_engineRunId_key" ON "flo_player_dna"("engineRunId");

-- CreateIndex
CREATE INDEX "flo_recommendations_engineRunId_idx" ON "flo_recommendations"("engineRunId");

-- CreateIndex
CREATE INDEX "flo_recommendations_recommendationType_idx" ON "flo_recommendations"("recommendationType");

-- CreateIndex
CREATE INDEX "flo_recommendations_rank_idx" ON "flo_recommendations"("rank");

-- CreateIndex
CREATE UNIQUE INDEX "flo_recommendations_engineRunId_recommendationType_key" ON "flo_recommendations"("engineRunId", "recommendationType");

-- CreateIndex
CREATE UNIQUE INDEX "flo_physical_builds_optimisationId_key" ON "flo_physical_builds"("optimisationId");

-- CreateIndex
CREATE INDEX "flo_physical_builds_recommendationId_idx" ON "flo_physical_builds"("recommendationId");

-- CreateIndex
CREATE INDEX "flo_physical_builds_playerId_idx" ON "flo_physical_builds"("playerId");

-- CreateIndex
CREATE INDEX "flo_physical_builds_version_idx" ON "flo_physical_builds"("version");

-- CreateIndex
CREATE INDEX "flo_physical_builds_status_idx" ON "flo_physical_builds"("status");

-- CreateIndex
CREATE UNIQUE INDEX "flo_physical_builds_playerId_version_key" ON "flo_physical_builds"("playerId", "version");

-- CreateIndex
CREATE INDEX "flo_play_tests_buildId_idx" ON "flo_play_tests"("buildId");

-- CreateIndex
CREATE UNIQUE INDEX "flo_optimisations_playTestId_key" ON "flo_optimisations"("playTestId");

-- CreateIndex
CREATE INDEX "flo_optimisations_playTestId_idx" ON "flo_optimisations"("playTestId");

-- CreateIndex
CREATE INDEX "flo_optimisations_sourceBuildId_idx" ON "flo_optimisations"("sourceBuildId");

-- CreateIndex
CREATE INDEX "flo_optimisations_optimisationEngineVersion_idx" ON "flo_optimisations"("optimisationEngineVersion");

-- CreateIndex
CREATE UNIQUE INDEX "flo_engine_versions_version_key" ON "flo_engine_versions"("version");

-- CreateIndex
CREATE INDEX "flo_engine_versions_status_idx" ON "flo_engine_versions"("status");

-- AddForeignKey
ALTER TABLE "flo_dna_tests" ADD CONSTRAINT "flo_dna_tests_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "flo_players"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flo_dna_responses" ADD CONSTRAINT "flo_dna_responses_dnaTestId_fkey" FOREIGN KEY ("dnaTestId") REFERENCES "flo_dna_tests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flo_engine_runs" ADD CONSTRAINT "flo_engine_runs_dnaTestId_fkey" FOREIGN KEY ("dnaTestId") REFERENCES "flo_dna_tests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flo_player_dna" ADD CONSTRAINT "flo_player_dna_engineRunId_fkey" FOREIGN KEY ("engineRunId") REFERENCES "flo_engine_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flo_recommendations" ADD CONSTRAINT "flo_recommendations_engineRunId_fkey" FOREIGN KEY ("engineRunId") REFERENCES "flo_engine_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flo_physical_builds" ADD CONSTRAINT "flo_physical_builds_recommendationId_fkey" FOREIGN KEY ("recommendationId") REFERENCES "flo_recommendations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flo_physical_builds" ADD CONSTRAINT "flo_physical_builds_optimisationId_fkey" FOREIGN KEY ("optimisationId") REFERENCES "flo_optimisations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flo_physical_builds" ADD CONSTRAINT "flo_physical_builds_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "flo_players"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flo_play_tests" ADD CONSTRAINT "flo_play_tests_buildId_fkey" FOREIGN KEY ("buildId") REFERENCES "flo_physical_builds"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flo_optimisations" ADD CONSTRAINT "flo_optimisations_playTestId_fkey" FOREIGN KEY ("playTestId") REFERENCES "flo_play_tests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flo_optimisations" ADD CONSTRAINT "flo_optimisations_sourceBuildId_fkey" FOREIGN KEY ("sourceBuildId") REFERENCES "flo_physical_builds"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
