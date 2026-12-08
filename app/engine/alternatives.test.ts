import { describe, expect, it } from "vitest";

import { generateStructuredRecommendations } from "./alternatives";
import { calculateBuildScore } from "./build-scoring";
import { calculatePlayerDna } from "./player-dna";
import { EXP_001_RESPONSES } from "./test-fixtures";

describe("FLO DNA Alternative Model V1.0", () => {
  it("produces the locked EXP-001 recommendation set", () => {
    const playerDna = calculatePlayerDna(
      EXP_001_RESPONSES,
    );

    const recommendations =
      generateStructuredRecommendations(playerDna);

    expect(recommendations).toHaveLength(3);

    const [best, control, attack] = recommendations;

    expect(best.type).toBe("BEST_MATCH");
    expect(best.build.buildId).toBe("B1757");
    expect(best.componentChangesFromBest).toBe(0);

    expect(best.build.components).toEqual({
      foam: "Medium EVA",
      face: "24K Carbon",
      internal: "Standard",
      texture: "3DX Spin",
      holes: "36",
      weight: "355–365 g",
    });

    expect(control.type).toBe("MORE_CONTROL");
    expect(control.build.buildId).toBe("B3773");
    expect(control.componentChangesFromBest).toBe(1);

    expect(control.build.components).toEqual({
      foam: "Soft–Hard–Soft",
      face: "24K Carbon",
      internal: "Standard",
      texture: "3DX Spin",
      holes: "36",
      weight: "355–365 g",
    });

    expect(attack.type).toBe("MORE_ATTACK");
    expect(attack.build.buildId).toBe("B1613");
    expect(attack.componentChangesFromBest).toBe(1);

    expect(attack.build.components).toEqual({
      foam: "Medium EVA",
      face: "18K Carbon",
      internal: "Standard",
      texture: "3DX Spin",
      holes: "36",
      weight: "355–365 g",
    });
  });

  it("keeps every alternative within 80% of the original Best Match score", () => {
    const playerDna = calculatePlayerDna(
      EXP_001_RESPONSES,
    );

    const recommendations =
      generateStructuredRecommendations(playerDna);

    const best = recommendations[0];

    const minimumAllowedScore =
      best.build.score.finalScore * 0.8;

    for (const recommendation of recommendations.slice(1)) {
      const originalScore = calculateBuildScore(
        playerDna,
        recommendation.build,
      );

      expect(
        originalScore.finalScore,
      ).toBeGreaterThanOrEqual(
        minimumAllowedScore,
      );
    }
  });

  it("does not return the Best Match again as an alternative", () => {
    const playerDna = calculatePlayerDna(
      EXP_001_RESPONSES,
    );

    const recommendations =
      generateStructuredRecommendations(playerDna);

    const buildIds = recommendations.map(
      (recommendation) =>
        recommendation.build.buildId,
    );

    expect(new Set(buildIds).size).toBe(
      buildIds.length,
    );
  });
});
