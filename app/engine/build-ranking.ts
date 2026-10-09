import { calculateBuildScore } from "./build-scoring";
import { generateBuildUniverse } from "./build-universe";
import type {
  BuildUniverseEntry,
  PlayerDnaResult,
  RankedBuild,
} from "./types";

function compareScoredBuilds(
  a: Omit<RankedBuild, "rank">,
  b: Omit<RankedBuild, "rank">,
): number {
  if (b.score.finalScore !== a.score.finalScore) {
    return b.score.finalScore - a.score.finalScore;
  }

  if (b.score.playerMatch !== a.score.playerMatch) {
    return b.score.playerMatch - a.score.playerMatch;
  }

  if (b.durability !== a.durability) {
    return b.durability - a.durability;
  }

  return a.buildId.localeCompare(b.buildId);
}

export function rankBuildsForPlayer(
  playerDna: PlayerDnaResult,
  builds: readonly BuildUniverseEntry[] = generateBuildUniverse(),
): RankedBuild[] {
  const scoredBuilds = builds.map((build) => ({
    ...build,
    score: calculateBuildScore(playerDna, build),
  }));

  scoredBuilds.sort(compareScoredBuilds);

  return scoredBuilds.map((build, index) => ({
    ...build,
    rank: index + 1,
  }));
}

export function getTopBuildsForPlayer(
  playerDna: PlayerDnaResult,
  limit = 10,
): RankedBuild[] {
  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error(
      `FLO DNA build limit must be a positive integer. Received: ${limit}`,
    );
  }

  return rankBuildsForPlayer(playerDna).slice(0, limit);
}
