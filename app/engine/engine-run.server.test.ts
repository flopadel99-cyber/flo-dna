import { afterAll, describe, expect, it } from "vitest";

import prisma from "../db.server";
import { executeDnaEngineRun } from "./engine-run.server";
import { EXP_001_RESPONSES } from "./test-fixtures";

let playerId: string | null = null;
let dnaTestId: string | null = null;
let engineRunId: string | null = null;

afterAll(async () => {
  if (engineRunId) {
    await prisma.recommendation.deleteMany({
      where: { engineRunId },
    });

    await prisma.playerDNA.deleteMany({
      where: { engineRunId },
    });

    await prisma.engineRun.deleteMany({
      where: { id: engineRunId },
    });
  }

  if (dnaTestId) {
    await prisma.dNAResponse.deleteMany({
      where: { dnaTestId },
    });

    await prisma.dNATest.deleteMany({
      where: { id: dnaTestId },
    });
  }

  if (playerId) {
    await prisma.player.deleteMany({
      where: { id: playerId },
    });
  }

  await prisma.$disconnect();
});

describe("FLO DNA engine-run persistence", () => {
  it("persists EXP-001 Player DNA and recommendations atomically", async () => {
    const player = await prisma.player.create({
      data: {
        firstName: "EXP",
        lastName: "001",
        email: `exp001-${Date.now()}@flo-dna.test`,
        country: "Netherlands",
      },
    });

    playerId = player.id;

    const dnaTest = await prisma.dNATest.create({
      data: {
        playerId: player.id,
        experimentId: `EXP-INTEGRATION-${Date.now()}`,
        cohort: "FOUNDING_001",
        questionnaireVersion: "1.0",
        status: "COMPLETED",
        currentRacket: "Babolat Technical Viper",
        submittedAt: new Date(),
      },
    });

    dnaTestId = dnaTest.id;

    const engineRun = await executeDnaEngineRun({
      dnaTestId: dnaTest.id,
      responses: EXP_001_RESPONSES,
      runType: "ORIGINAL",
    });

    engineRunId = engineRun.id;

    expect(engineRun.recommendations[0].mould).toBe(
      "FLO Airo",
    );

    expect(engineRun.recommendations[1].mould).toBe(
      "FLO Airo",
    );

    expect(engineRun.recommendations[2].mould).toBe(
      "FLO Airo",
    );

    expect(engineRun.engineVersion).toBe("1.1.0");
    expect(engineRun.questionMatrixVersion).toBe("1.0");
    expect(engineRun.componentDnaVersion).toBe("1.0");
    expect(engineRun.mouldDnaVersion).toBe("1.0");
    expect(engineRun.durabilityModelVersion).toBe("1.0");
    expect(engineRun.behaviourRulesVersion).toBe("1.0");
    expect(engineRun.alternativeModelVersion).toBe("1.0");
    expect(engineRun.runType).toBe("ORIGINAL");

    expect(engineRun.playerDNA).not.toBeNull();

    expect(
      engineRun.playerDNA?.reboundScore,
    ).toBeCloseTo(-17.894736842105264, 10);

    expect(
      engineRun.playerDNA?.spinScore,
    ).toBeCloseTo(66.66666666666667, 10);

    expect(engineRun.recommendations).toHaveLength(3);

    expect(
      engineRun.recommendations.map(
        (recommendation) =>
          recommendation.recommendationType,
      ),
    ).toEqual([
      "BEST_MATCH",
      "MORE_CONTROL",
      "MORE_ATTACK",
    ]);

    expect(
      engineRun.recommendations.map(
        (recommendation) => recommendation.rank,
      ),
    ).toEqual([1, 2, 3]);

    expect(engineRun.recommendations[0]).toMatchObject({
      recommendationType: "BEST_MATCH",
      surface: "24K Carbon",
      foam: "Medium EVA",
      internalTechnology: "Standard",
      texture: "3DX Spin",
      holes: 36,
      weight: "355–365 g",
      finalScore: 100,
    });

    expect(engineRun.recommendations[1]).toMatchObject({
      recommendationType: "MORE_CONTROL",
      surface: "24K Carbon",
      foam: "Soft–Hard–Soft",
      internalTechnology: "Standard",
      texture: "3DX Spin",
      holes: 36,
      weight: "355–365 g",
      finalScore: 100,
    });

    expect(engineRun.recommendations[2]).toMatchObject({
      recommendationType: "MORE_ATTACK",
      surface: "18K Carbon",
      foam: "Medium EVA",
      internalTechnology: "Standard",
      texture: "3DX Spin",
      holes: 36,
      weight: "355–365 g",
      finalScore: 100,
    });
  }, 30000);
});
