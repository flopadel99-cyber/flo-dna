import { describe, expect, it } from "vitest";

import { calculatePlayerDna } from "./player-dna";
import type { DnaResponse } from "./types";

/**
 * FLO DNA Engine V1.1 parity benchmark
 *
 * Source:
 * FLO_DNA_Engine_V1_1.xlsx
 * Experiments → EXP-001 → Netherlands Ambassador
 *
 * These expected values reproduce the workbook's Player DNA formulas.
 */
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

const EXPECTED = {
  rebound: {
    rawScore: -34,
    theoreticalMax: 190,
    score: -17.894736842105264,
    confidence: 40.19736842105263,
    interpretation: "Mild decrease",
  },
  faceStiffness: {
    rawScore: 46,
    theoreticalMax: 152,
    score: 30.263157894736842,
    confidence: 53.166666666666664,
    interpretation: "Moderate increase",
  },
  foamFirmness: {
    rawScore: 45,
    theoreticalMax: 210,
    score: 21.428571428571427,
    confidence: 44.07692307692308,
    interpretation: "Mild increase",
  },
  forgiveness: {
    rawScore: 29,
    theoreticalMax: 198,
    score: 14.646464646464647,
    confidence: 37.57575757575757,
    interpretation: "Mild increase",
  },
  manoeuvrability: {
    rawScore: 31,
    theoreticalMax: 242,
    score: 12.809917355371901,
    confidence: 36.91428571428571,
    interpretation: "Mild increase",
  },
  stability: {
    rawScore: 52,
    theoreticalMax: 194,
    score: 26.804123711340207,
    confidence: 53.91304347826087,
    interpretation: "Moderate increase",
  },
  powerAssistance: {
    rawScore: -21,
    theoreticalMax: 128,
    score: -16.40625,
    confidence: 39.2271662763466,
    interpretation: "Mild decrease",
  },
  control: {
    rawScore: 52,
    theoreticalMax: 160,
    score: 32.5,
    confidence: 59.787910922587486,
    interpretation: "Moderate increase",
  },
  comfort: {
    rawScore: 18,
    theoreticalMax: 102,
    score: 17.647058823529413,
    confidence: 42.61904761904762,
    interpretation: "Mild increase",
  },
  spin: {
    rawScore: 32,
    theoreticalMax: 48,
    score: 66.66666666666667,
    confidence: 80,
    interpretation: "Strong increase",
  },
} as const;

describe("FLO DNA Player DNA calculator", () => {
  it("matches Engine V1.1 EXP-001 exactly", () => {
    const result = calculatePlayerDna(EXP_001_RESPONSES);

    for (const dimension of Object.keys(EXPECTED) as Array<
      keyof typeof EXPECTED
    >) {
      const actual = result[dimension];
      const expected = EXPECTED[dimension];

      expect(actual.rawScore).toBe(expected.rawScore);
      expect(actual.theoreticalMax).toBe(expected.theoreticalMax);
      expect(actual.score).toBeCloseTo(expected.score, 10);
      expect(actual.confidence).toBeCloseTo(expected.confidence, 10);
      expect(actual.interpretation).toBe(expected.interpretation);
    }
  });
});
