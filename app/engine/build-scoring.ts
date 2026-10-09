import {
  DNA_DIMENSIONS,
  type BuildDnaResult,
  type BuildScoreResult,
  type PlayerDnaResult,
} from "./types";

export const DURABILITY_WEIGHT_V1_1 = 0.12;

export function calculatePlayerMatch(
  playerDna: PlayerDnaResult,
  buildDna: BuildDnaResult,
): number {
  let weightedSimilarityTotal = 0;
  let confidenceWeightTotal = 0;

  for (const dimension of DNA_DIMENSIONS) {
    const player = playerDna[dimension];
    const build = buildDna.dna[dimension];

    const similarity =
      1 - Math.abs(build - player.score) / 200;

    const confidenceWeight =
      0.35 + 0.65 * (player.confidence / 100);

    weightedSimilarityTotal +=
      similarity * confidenceWeight;

    confidenceWeightTotal += confidenceWeight;
  }

  if (confidenceWeightTotal === 0) {
    return 0;
  }

  return (
    100 *
    weightedSimilarityTotal /
    confidenceWeightTotal
  );
}

export function calculateDurabilityAdjustment(
  durability: number,
  durabilityWeight = DURABILITY_WEIGHT_V1_1,
): number {
  return (
    durability /
    3 *
    (durabilityWeight * 100)
  );
}

export function calculateBuildScore(
  playerDna: PlayerDnaResult,
  buildDna: BuildDnaResult,
  durabilityWeight = DURABILITY_WEIGHT_V1_1,
): BuildScoreResult {
  const playerMatch = calculatePlayerMatch(
    playerDna,
    buildDna,
  );

  const durabilityAdjustment =
    calculateDurabilityAdjustment(
      buildDna.durability,
      durabilityWeight,
    );

  const finalScore = Math.max(
    0,
    Math.min(
      100,
      playerMatch + durabilityAdjustment,
    ),
  );

  return {
    playerMatch,
    durabilityAdjustment,
    finalScore,
  };
}
