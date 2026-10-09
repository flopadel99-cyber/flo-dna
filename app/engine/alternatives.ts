import { generateBuildUniverse } from "./build-universe";
import { calculateBuildScore } from "./build-scoring";
import { rankBuildsForPlayer } from "./build-ranking";
import {
  DNA_DIMENSIONS,
  type BuildUniverseEntry,
  type PlayerDnaResult,
  type RankedBuild,
  type StructuredRecommendation,
} from "./types";

const MIN_ALTERNATIVE_SCORE_RATIO = 0.8;

const CONTROL_SHIFTS = {
  rebound: -15,
  powerAssistance: -15,
  control: 20,
  stability: 10,
} as const;

const ATTACK_SHIFTS = {
  rebound: 15,
  powerAssistance: 15,
  stability: 10,
  spin: 10,
} as const;

function clampDnaScore(value: number): number {
  return Math.max(-100, Math.min(100, value));
}

function createShiftedPlayerDna(
  playerDna: PlayerDnaResult,
  shifts: Partial<Record<(typeof DNA_DIMENSIONS)[number], number>>,
): PlayerDnaResult {
  return Object.fromEntries(
    DNA_DIMENSIONS.map((dimension) => {
      const original = playerDna[dimension];
      const shift = shifts[dimension] ?? 0;

      return [
        dimension,
        {
          ...original,
          score: clampDnaScore(original.score + shift),
        },
      ];
    }),
  ) as PlayerDnaResult;
}

function countComponentChanges(
  a: BuildUniverseEntry,
  b: BuildUniverseEntry,
): number {
  const keys = [
    "foam",
    "face",
    "internal",
    "texture",
    "holes",
    "weight",
  ] as const;

  return keys.reduce(
    (count, key) =>
      count +
      (a.components[key] === b.components[key] ? 0 : 1),
    0,
  );
}

function rankAlternativeCandidates(
  shiftedPlayerDna: PlayerDnaResult,
  originalPlayerDna: PlayerDnaResult,
  bestBuild: RankedBuild,
  builds: readonly BuildUniverseEntry[],
): Array<{
  build: RankedBuild;
  componentChangesFromBest: number;
}> {
  const minimumAllowedScore =
    bestBuild.score.finalScore * MIN_ALTERNATIVE_SCORE_RATIO;

  return builds
    .filter((build) => build.buildId !== bestBuild.buildId)
    .map((build) => {
      const directionalScore = calculateBuildScore(
        shiftedPlayerDna,
        build,
      );

      const originalScore = calculateBuildScore(
        originalPlayerDna,
        build,
      );

      const componentChangesFromBest =
        countComponentChanges(bestBuild, build);

      return {
        build: {
          ...build,
          rank: 0,
          score: directionalScore,
        },
        originalScore,
        componentChangesFromBest,
      };
    })
    .filter(
      (candidate) =>
        candidate.originalScore.finalScore >=
          minimumAllowedScore &&
        candidate.componentChangesFromBest > 0,
    )
    .sort((a, b) => {
      if (
        b.build.score.finalScore !==
        a.build.score.finalScore
      ) {
        return (
          b.build.score.finalScore -
          a.build.score.finalScore
        );
      }

      if (
        b.build.score.playerMatch !==
        a.build.score.playerMatch
      ) {
        return (
          b.build.score.playerMatch -
          a.build.score.playerMatch
        );
      }

      if (
        a.componentChangesFromBest !==
        b.componentChangesFromBest
      ) {
        return (
          a.componentChangesFromBest -
          b.componentChangesFromBest
        );
      }

      if (
        b.originalScore.finalScore !==
        a.originalScore.finalScore
      ) {
        return (
          b.originalScore.finalScore -
          a.originalScore.finalScore
        );
      }

      if (
        b.originalScore.playerMatch !==
        a.originalScore.playerMatch
      ) {
        return (
          b.originalScore.playerMatch -
          a.originalScore.playerMatch
        );
      }

      if (b.build.durability !== a.build.durability) {
        return b.build.durability - a.build.durability;
      }

      return a.build.buildId.localeCompare(
        b.build.buildId,
      );
    });
}

function createAlternativeRecommendation(
  type: "MORE_CONTROL" | "MORE_ATTACK",
  playerDna: PlayerDnaResult,
  bestBuild: RankedBuild,
  builds: readonly BuildUniverseEntry[],
): StructuredRecommendation | null {
  const shiftedPlayerDna = createShiftedPlayerDna(
    playerDna,
    type === "MORE_CONTROL"
      ? CONTROL_SHIFTS
      : ATTACK_SHIFTS,
  );

  const [candidate] = rankAlternativeCandidates(
    shiftedPlayerDna,
    playerDna,
    bestBuild,
    builds,
  );

  if (!candidate) {
    return null;
  }

  return {
    type,
    build: {
      ...candidate.build,
      rank: 1,
    },
    componentChangesFromBest:
      candidate.componentChangesFromBest,
  };
}

export function generateStructuredRecommendations(
  playerDna: PlayerDnaResult,
): StructuredRecommendation[] {
  const builds = generateBuildUniverse();

  const [bestBuild] = rankBuildsForPlayer(
    playerDna,
    builds,
  );

  if (!bestBuild) {
    throw new Error(
      "FLO DNA could not determine a Best Match build.",
    );
  }

  const recommendations: StructuredRecommendation[] = [
    {
      type: "BEST_MATCH",
      build: bestBuild,
      componentChangesFromBest: 0,
    },
  ];

  const controlAlternative =
    createAlternativeRecommendation(
      "MORE_CONTROL",
      playerDna,
      bestBuild,
      builds,
    );

  const attackAlternative =
    createAlternativeRecommendation(
      "MORE_ATTACK",
      playerDna,
      bestBuild,
      builds,
    );

  if (controlAlternative) {
    recommendations.push(controlAlternative);
  }

  if (attackAlternative) {
    recommendations.push(attackAlternative);
  }

  return recommendations;
}
