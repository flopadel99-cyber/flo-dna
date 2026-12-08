import { describe, expect, it } from "vitest";

import { calculateBuildDna } from "./build-dna";
import { calculateBuildScore } from "./build-scoring";
import { calculatePlayerDna } from "./player-dna";
import type { DnaResponse } from "./types";

const EXP_001_RESPONSES = [
  { questionId: "Q01", value: 1 },
  { questionId: "Q02", value: 0 },
  { questionId: "Q03", value: 1 },
  { questionId: "Q04", value: -1 },
  { questionId: "Q05", value: -1 },
  { questionId: "Q06", value: -1 },
  { questionId: "Q07", value: 1 },
  { questionId: "Q08", value: 1 },
  { questionId: "Q09", value: 2 },
  { questionId: "Q10", value: 2 },
  { questionId: "Q11", value: -2 },
  { questionId: "Q12", value: 1 },
  { questionId: "Q13", value: -1 },
  { questionId: "Q14", value: -1 },
  { questionId: "Q15", value: 1 },
  { questionId: "Q16", value: 1 },
  { questionId: "Q17", value: -1 },
  { questionId: "Q18", value: -1 },
  { questionId: "Q19", value: 1 },
  { questionId: "Q20", value: 1 },
  { questionId: "Q21", value: 0 },
  { questionId: "Q22", value: 1 },
  { questionId: "Q23", value: 1 },
  { questionId: "Q24", value: 1 },
  { questionId: "Q25", value: 0 },
  { questionId: "Q26", value: 1 },
  { questionId: "Q27", value: 1 },
  { questionId: "Q28", value: 1 },
  { questionId: "Q29", value: 1 },
  { questionId: "Q30", value: -1 },
  { questionId: "Q31", value: -1 },
  { questionId: "Q32", value: 1 },
  { questionId: "Q33", value: 1 },
  { questionId: "Q34", value: 1 },
  { questionId: "Q35", value: 1 },
  { questionId: "Q36", value: 1 },
  { questionId: "Q37", value: 1 },
  { questionId: "Q38", value: 2 },
  { questionId: "Q39", value: 2 },
  { questionId: "Q40", value: -1 },
  { questionId: "Q41", value: 1 },
  { questionId: "Q42", value: 1 },
  { questionId: "Q43", value: 0 },
  { questionId: "Q44", value: 1 },
  { questionId: "Q45", value: 1 },
  { questionId: "Q46", value: 2 },
  { questionId: "Q47", value: 1 },
  { questionId: "Q48", value: 0 },
] as const satisfies readonly DnaResponse[];

describe("FLO DNA build scoring", () => {
  it("matches Engine V1.1 EXP-001 against B0001", () => {
    const playerDna = calculatePlayerDna(
      EXP_001_RESPONSES,
    );

    const buildDna = calculateBuildDna({
      foam: "Soft EVA",
      face: "Fibreglass",
      internal: "Standard",
      texture: "Smooth",
      holes: "1",
      weight: "345–355 g",
    });

    const score = calculateBuildScore(
      playerDna,
      buildDna,
    );

    expect(score.playerMatch).toBeCloseTo(
      65.0573853070458,
      10,
    );

    expect(score.durabilityAdjustment).toBe(-12);

    expect(score.finalScore).toBeCloseTo(
      53.057385307045806,
      10,
    );
  });
});
