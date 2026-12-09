import { describe, expect, it } from "vitest";

import { rankMouldsForPlayer } from "./mould-scoring";
import type { PlayerDnaResult } from "./types";

function dna(
  overrides: Partial<
    Record<
      keyof PlayerDnaResult,
      number
    >
  > = {},
): PlayerDnaResult {
  const dimensions = [
    "rebound",
    "faceStiffness",
    "foamFirmness",
    "forgiveness",
    "manoeuvrability",
    "stability",
    "powerAssistance",
    "control",
    "comfort",
    "spin",
  ] as const;

  return Object.fromEntries(
    dimensions.map((dimension) => [
      dimension,
      {
        score: overrides[dimension] ?? 0,
        confidence: 1,
        rawScore: 0,
        theoreticalMax: 1,
        interpretation:
          "Neutral / unresolved",
      },
    ]),
  ) as PlayerDnaResult;
}

const candidates = [
  { name: "3 EYE", shape: null },
  { name: "Assassin", shape: "ROUND" },
  { name: "Assassin 2", shape: null },
  { name: "Bull Assassin", shape: null },
  { name: "Carboro", shape: "DIAMOND" },
  { name: "Diamond", shape: "DIAMOND" },
  { name: "DIVA", shape: "DIAMOND" },
  { name: "ESBAN", shape: "TEARDROP" },
  { name: "FLO Airo", shape: null },
  { name: "FLO Diamond", shape: null },
  { name: "FLO Round", shape: null },
  { name: "Fusion", shape: "ROUND" },
  { name: "Hybrid", shape: null },
  { name: "Inferno", shape: "ROUND" },
  { name: "Renegade", shape: "ROUND" },
  { name: "Round", shape: "ROUND" },
  { name: "Spectrum", shape: "TEARDROP" },
  { name: "Strike", shape: "ROUND" },
  { name: "V400", shape: "ROUND" },
  { name: "Winner", shape: "TEARDROP" },
] as const;

describe("FLO mould scoring V1.0", () => {
  it("ranks all 20 canonical moulds", () => {
    const ranked = rankMouldsForPlayer({
      playerDna: dna(),
      recommendationType: "BEST_MATCH",
      preferredShapes: [],
      candidates,
    });

    expect(ranked).toHaveLength(20);

    expect(
      new Set(ranked.map((mould) => mould.name)).size,
    ).toBe(20);
  });

  it("uses preferred shape as a continuity bonus, not a filter", () => {
    const ranked = rankMouldsForPlayer({
      playerDna: dna(),
      recommendationType: "BEST_MATCH",
      preferredShapes: ["ROUND"],
      candidates,
    });

    expect(ranked).toHaveLength(20);

    const strike = ranked.find(
      (mould) => mould.name === "Strike",
    );

    const esban = ranked.find(
      (mould) => mould.name === "ESBAN",
    );

    expect(strike?.continuityBonus).toBe(2);
    expect(esban?.continuityBonus).toBe(0);
  });

  it("preserves evidence confidence separately from score", () => {
    const ranked = rankMouldsForPlayer({
      playerDna: dna(),
      recommendationType: "BEST_MATCH",
      preferredShapes: [],
      candidates,
    });

    const assassin = ranked.find(
      (mould) => mould.name === "Assassin",
    );

    const strike = ranked.find(
      (mould) => mould.name === "Strike",
    );

    expect(assassin?.evidenceConfidence).toBeCloseTo(
      34 / 36,
    );

    expect(strike?.evidenceConfidence).toBeCloseTo(
      16 / 36,
    );
  });

  it("changes personalised scoring between control and attack directions", () => {
    const player = dna({
      control: 75,
      forgiveness: 60,
      manoeuvrability: 45,
      stability: 50,
      powerAssistance: 40,
      spin: 55,
    });

    const control = rankMouldsForPlayer({
      playerDna: player,
      recommendationType: "MORE_CONTROL",
      preferredShapes: [],
      candidates,
    });

    const attack = rankMouldsForPlayer({
      playerDna: player,
      recommendationType: "MORE_ATTACK",
      preferredShapes: [],
      candidates,
    });

    const controlAssassin = control.find(
      (mould) => mould.name === "Assassin",
    );

    const attackAssassin = attack.find(
      (mould) => mould.name === "Assassin",
    );

    expect(
      controlAssassin?.personalisedCourtScore,
    ).not.toBe(
      attackAssassin?.personalisedCourtScore,
    );
  });

  it("returns the list in descending score order", () => {
    const ranked = rankMouldsForPlayer({
      playerDna: dna(),
      recommendationType: "BEST_MATCH",
      preferredShapes: [],
      candidates,
    });

    for (let index = 1; index < ranked.length; index += 1) {
      expect(
        ranked[index - 1].score,
      ).toBeGreaterThanOrEqual(
        ranked[index].score,
      );
    }
  });
});
