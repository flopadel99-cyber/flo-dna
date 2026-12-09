import type { Prisma } from "@prisma/client";

import prisma from "../db.server";

import { generateStructuredRecommendations } from "./alternatives";
import { ensureCurrentEngineVersion } from "./engine-version.server";
import { calculatePlayerDna } from "./player-dna";
import { rankMouldsForPlayer } from "./mould-scoring";
import { findClosestRetailRacket } from "./retail-matcher";
import type { RetailRacketShape } from "./retail-catalogue";
import type { DnaResponse } from "./types";
import { ENGINE_VERSIONS } from "./versions";

type RunType = "ORIGINAL" | "RESEARCH_RERUN";

export async function executeDnaEngineRun({
  dnaTestId,
  responses,
  runType = "ORIGINAL",
  transaction,
}: {
  dnaTestId: string;
  responses: readonly DnaResponse[];
  runType?: RunType;
  transaction?: Prisma.TransactionClient;
}) {
  const execute = async (
    tx: Prisma.TransactionClient,
  ) => {
    await ensureCurrentEngineVersion(tx);

    const dnaTest = await tx.dNATest.findUnique({
      where: {
        id: dnaTestId,
      },
      select: {
        id: true,
        preferredShapes: true,
      },
    });

    if (!dnaTest) {
      throw new Error(
        `FLO DNA test not found: ${dnaTestId}`,
      );
    }

    const playerDna = calculatePlayerDna(responses);

    const recommendations =
      generateStructuredRecommendations(playerDna);
    const engineRun = await tx.engineRun.create({
      data: {
        dnaTestId,
        engineVersion: ENGINE_VERSIONS.engine,
        questionMatrixVersion:
          ENGINE_VERSIONS.questionMatrix,
        componentDnaVersion:
          ENGINE_VERSIONS.componentDna,
        mouldDnaVersion:
          ENGINE_VERSIONS.mouldDna,
        durabilityModelVersion:
          ENGINE_VERSIONS.durabilityModel,
        behaviourRulesVersion:
          ENGINE_VERSIONS.behaviourRules,
        alternativeModelVersion:
          ENGINE_VERSIONS.alternativeModel,
        runType,
      },
    });

    const mouldCandidates =
      await tx.mould.findMany({
        where: {
          active: true,
        },
        select: {
          name: true,
          shape: true,
        },
      });

    await tx.playerDNA.create({
      data: {
        engineRunId: engineRun.id,

        reboundScore: playerDna.rebound.score,
        reboundConfidence:
          playerDna.rebound.confidence,

        faceStiffnessScore:
          playerDna.faceStiffness.score,
        faceStiffnessConfidence:
          playerDna.faceStiffness.confidence,

        foamFirmnessScore:
          playerDna.foamFirmness.score,
        foamFirmnessConfidence:
          playerDna.foamFirmness.confidence,

        forgivenessScore:
          playerDna.forgiveness.score,
        forgivenessConfidence:
          playerDna.forgiveness.confidence,

        manoeuvrabilityScore:
          playerDna.manoeuvrability.score,
        manoeuvrabilityConfidence:
          playerDna.manoeuvrability.confidence,

        stabilityScore:
          playerDna.stability.score,
        stabilityConfidence:
          playerDna.stability.confidence,

        powerAssistanceScore:
          playerDna.powerAssistance.score,
        powerAssistanceConfidence:
          playerDna.powerAssistance.confidence,

        controlScore:
          playerDna.control.score,
        controlConfidence:
          playerDna.control.confidence,

        comfortScore:
          playerDna.comfort.score,
        comfortConfidence:
          playerDna.comfort.confidence,

        spinScore:
          playerDna.spin.score,
        spinConfidence:
          playerDna.spin.confidence,
      },
    });

    for (const [index, recommendation] of
      recommendations.entries()) {
      const build = recommendation.build;

      const [mouldMatch] =
        rankMouldsForPlayer({
          playerDna,
          recommendationType:
            recommendation.type,
          preferredShapes:
            dnaTest.preferredShapes,
          candidates: mouldCandidates,
        });

      if (!mouldMatch) {
        throw new Error(
          "FLO DNA could not determine a mould recommendation.",
        );
      }

      await tx.recommendation.create({
        data: {
          engineRunId: engineRun.id,
          recommendationType:
            recommendation.type,

          mould: mouldMatch.name,
          surface: build.components.face,
          foam: build.components.foam,
          internalTechnology:
            build.components.internal,
          texture: build.components.texture,
          holes: Number(build.components.holes),
          weight: build.components.weight,
          balance: null,
          handle: null,

          equipmentMatchScore:
            build.score.playerMatch,

          behaviourModifier: 0,
          durabilityModifier:
            build.score.durabilityAdjustment,
          continuityModifier: 0,

          finalScore: build.score.finalScore,
          rank: index + 1,

          scoreBreakdown: {
            buildId: build.buildId,
            durability: build.durability,
            componentChangesFromBest:
              recommendation.componentChangesFromBest,
            playerMatch:
              build.score.playerMatch,
            durabilityAdjustment:
              build.score.durabilityAdjustment,
            finalScore:
              build.score.finalScore,

            mould: {
              name: mouldMatch.name,
              shape: mouldMatch.shape,
              score: mouldMatch.score,
              testedPerformanceScore:
                mouldMatch.testedPerformanceScore,
              personalisedCourtScore:
                mouldMatch.personalisedCourtScore,
              continuityBonus:
                mouldMatch.continuityBonus,
              evidenceConfidence:
                mouldMatch.evidenceConfidence,
              adjustedGroups:
                mouldMatch.adjustedGroups,
            },
          },
        },
      });
    }

    const persistedRun =
      await tx.engineRun.findUniqueOrThrow({
        where: {
          id: engineRun.id,
        },
        include: {
          playerDNA: true,
          recommendations: {
            orderBy: {
              rank: "asc",
            },
          },
        },
      });

    const bestRecommendation =
      recommendations.find(
        (recommendation) =>
          recommendation.type === "BEST_MATCH",
      );

    if (!bestRecommendation) {
      throw new Error(
        "FLO DNA BEST recommendation was not generated.",
      );
    }

    const bestBuild =
      bestRecommendation.build.components;

    const preferredRetailShapes: RetailRacketShape[] =
      dnaTest.preferredShapes.map((shape) => {
        if (shape === "ROUND") {
          return "Round";
        }

        if (shape === "TEARDROP") {
          return "Teardrop";
        }

        return "Diamond";
      });

    const retailMatch =
      findClosestRetailRacket({
        surface: bestBuild.face,
        foam: bestBuild.foam,
        internalTechnology:
          bestBuild.internal,
        texture: bestBuild.texture,
        holes: bestBuild.holes,
        weight: bestBuild.weight,
      }, preferredRetailShapes);

    return {
      ...persistedRun,
      retailMatch,
    };
  };

  if (transaction) {
    return execute(transaction);
  }

  return prisma.$transaction(execute, {
    maxWait: 10000,
    timeout: 20000,
  });
}
