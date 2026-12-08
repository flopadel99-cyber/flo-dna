import { describe, expect, it } from "vitest";

import {
  getTopBuildsForPlayer,
  rankBuildsForPlayer,
} from "./build-ranking";
import { calculatePlayerDna } from "./player-dna";
import { EXP_001_RESPONSES } from "./test-fixtures";

describe("FLO DNA build ranking", () => {
  it("ranks EXP-001 across all 5,040 builds", () => {
    const playerDna = calculatePlayerDna(
      EXP_001_RESPONSES,
    );

    const ranked = rankBuildsForPlayer(playerDna);

    expect(ranked).toHaveLength(5040);

    expect(ranked[0].rank).toBe(1);
    expect(ranked.at(-1)?.rank).toBe(5040);

    expect(ranked[0].buildId).toBe("B1757");

    expect(ranked[0].components).toEqual({
      foam: "Medium EVA",
      face: "24K Carbon",
      internal: "Standard",
      texture: "3DX Spin",
      holes: "36",
      weight: "355–365 g",
    });

    expect(ranked[0].score.playerMatch).toBeCloseTo(
      89.7516919478,
      8,
    );

    expect(ranked[0].score.finalScore).toBe(100);

    expect(ranked[1].buildId).toBe("B1901");

    expect(ranked[1].components).toEqual({
      foam: "Medium EVA",
      face: "Forged Carbon",
      internal: "Standard",
      texture: "3DX Spin",
      holes: "36",
      weight: "355–365 g",
    });

    expect(ranked[1].score.finalScore).toBe(100);
  });

  it("returns only the requested number of top builds", () => {
    const playerDna = calculatePlayerDna(
      EXP_001_RESPONSES,
    );

    const topThree = getTopBuildsForPlayer(
      playerDna,
      3,
    );

    expect(topThree).toHaveLength(3);
    expect(topThree.map((build) => build.rank)).toEqual(
      [1, 2, 3],
    );
  });

  it("rejects invalid limits", () => {
    const playerDna = calculatePlayerDna(
      EXP_001_RESPONSES,
    );

    expect(() =>
      getTopBuildsForPlayer(playerDna, 0),
    ).toThrow(
      "FLO DNA build limit must be a positive integer.",
    );
  });
});
