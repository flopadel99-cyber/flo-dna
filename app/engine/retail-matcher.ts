import {
  getComponentOption,
  getComponentOptions,
} from "./component-dna";

import {
  FLO_RETAIL_RACKETS,
  type RetailRacketShape,
  type RetailRacketSpec,
} from "./retail-catalogue";

const DNA_DIMENSIONS = [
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

type ComparableGroup =
  | "Face"
  | "Foam"
  | "Internal"
  | "Texture"
  | "Holes"
  | "Weight";

export interface RetailMatchTarget {
  surface: string;
  foam: string;
  internalTechnology: string;
  texture: string;
  holes: number | string;
  weight: string;
}

export interface RetailComponentComparison {
  group: ComparableGroup;
  target: string;
  retail: string;
  similarity: number;
  exactMatch: boolean;
}

export interface RetailRacketMatch {
  racket: RetailRacketSpec;

  similarityScore: number;
  comparableComponents: number;
  exactMatches: number;

  coveragePercentage: number;

  eligible: boolean;

  comparisons: RetailComponentComparison[];
}

const MIN_COMPARABLE_COMPONENTS = 3;
const TOTAL_COMPARABLE_COMPONENTS = 6;

function componentDistance(
  group: ComparableGroup,
  optionA: string,
  optionB: string,
): number {
  const a = getComponentOption(group, optionA);
  const b = getComponentOption(group, optionB);

  let distance = 0;

  for (const dimension of DNA_DIMENSIONS) {
    distance += Math.abs(
      a.effects[dimension] -
        b.effects[dimension],
    );
  }

  distance += Math.abs(
    a.durability - b.durability,
  );

  return distance;
}

function maximumGroupDistance(
  group: ComparableGroup,
): number {
  const options = getComponentOptions(group);

  let maximum = 0;

  for (const a of options) {
    for (const b of options) {
      maximum = Math.max(
        maximum,
        componentDistance(
          group,
          a.option,
          b.option,
        ),
      );
    }
  }

  return maximum;
}

function componentSimilarity(
  group: ComparableGroup,
  target: string,
  retail: string,
): number {
  if (target === retail) {
    return 1;
  }

  try {
    const maximum =
      maximumGroupDistance(group);

    if (maximum === 0) {
      return 1;
    }

    const distance = componentDistance(
      group,
      target,
      retail,
    );

    return Math.max(
      0,
      Math.min(
        1,
        1 - distance / maximum,
      ),
    );
  } catch {
    return 0;
  }
}

export function scoreRetailRacket(
  target: RetailMatchTarget,
  racket: RetailRacketSpec,
): RetailRacketMatch {
  const candidates: Array<{
    group: ComparableGroup;
    target: string;
    retail: string | null;
  }> = [
    {
      group: "Face",
      target: target.surface,
      retail: racket.face,
    },
    {
      group: "Foam",
      target: target.foam,
      retail: racket.foam,
    },
    {
      group: "Internal",
      target: target.internalTechnology,
      retail: racket.internal,
    },
    {
      group: "Texture",
      target: target.texture,
      retail: racket.texture,
    },
    {
      group: "Holes",
      target: String(target.holes),
      retail: racket.holes,
    },
    {
      group: "Weight",
      target: target.weight,
      retail: racket.weight,
    },
  ];

  const comparisons =
    candidates
      .filter(
        (
          candidate,
        ): candidate is {
          group: ComparableGroup;
          target: string;
          retail: string;
        } => candidate.retail !== null,
      )
      .map((candidate) => {
        const similarity =
          componentSimilarity(
            candidate.group,
            candidate.target,
            candidate.retail,
          );

        return {
          group: candidate.group,
          target: candidate.target,
          retail: candidate.retail,
          similarity,
          exactMatch:
            candidate.target ===
            candidate.retail,
        };
      });

  const comparableComponents =
    comparisons.length;

  const exactMatches =
    comparisons.filter(
      (comparison) =>
        comparison.exactMatch,
    ).length;

  const similarityScore =
    comparableComponents === 0
      ? 0
      : (
          comparisons.reduce(
            (total, comparison) =>
              total +
              comparison.similarity,
            0,
          ) /
          comparableComponents
        ) *
        100;

  const coveragePercentage =
    (comparableComponents /
      TOTAL_COMPARABLE_COMPONENTS) *
    100;

  return {
    racket,
    similarityScore,
    comparableComponents,
    exactMatches,
    coveragePercentage,
    eligible:
      comparableComponents >=
      MIN_COMPARABLE_COMPONENTS,
    comparisons,
  };
}

export function rankRetailRackets(
  target: RetailMatchTarget,
  preferredShapes: readonly RetailRacketShape[] = [],
): RetailRacketMatch[] {
  return FLO_RETAIL_RACKETS
    .map((racket) =>
      scoreRetailRacket(
        target,
        racket,
      ),
    )
    .filter(
      (match) => match.eligible,
    )
    .sort((a, b) => {
      const similarityDifference =
        b.similarityScore -
        a.similarityScore;

      if (
        Math.abs(similarityDifference) >
        0.000001
      ) {
        return similarityDifference;
      }

      if (
        b.comparableComponents !==
        a.comparableComponents
      ) {
        return (
          b.comparableComponents -
          a.comparableComponents
        );
      }

      if (
        b.exactMatches !==
        a.exactMatches
      ) {
        return (
          b.exactMatches -
          a.exactMatches
        );
      }

      if (preferredShapes.length > 0) {
        const aPreferred =
          preferredShapes.includes(
            a.racket.shape,
          );

        const bPreferred =
          preferredShapes.includes(
            b.racket.shape,
          );

        if (aPreferred !== bPreferred) {
          return bPreferred ? 1 : -1;
        }
      }

      return a.racket.name.localeCompare(
        b.racket.name,
      );
    });
}

export function findClosestRetailRacket(
  target: RetailMatchTarget,
  preferredShapes: readonly RetailRacketShape[] = [],
): RetailRacketMatch | null {
  return (
    rankRetailRackets(
      target,
      preferredShapes,
    )[0] ??
    null
  );
}
