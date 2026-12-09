import {
  MOULD_DNA_V1_0,
  type MouldDnaProfile,
} from "./mould-dna";
import type {
  PlayerDnaResult,
  RecommendationType,
} from "./types";

export type MouldShapeValue =
  | "ROUND"
  | "TEARDROP"
  | "DIAMOND";

export interface MouldCandidateMetadata {
  name: string;
  shape: MouldShapeValue | null;
}

export interface RankedMould {
  name: string;
  shape: MouldShapeValue | null;

  score: number;
  testedPerformanceScore: number;
  personalisedCourtScore: number;
  continuityBonus: number;
  evidenceConfidence: number;

  adjustedGroups: {
    groundstrokesGlass: number;
    lobs: number;
    volleysHalfVolley: number;
    glassCorners: number;
    overheads: number;
  };
}

type GroupKey =
  | "groundstrokesGlass"
  | "lobs"
  | "volleysHalfVolley"
  | "glassCorners"
  | "overheads";

const EVIDENCE_MAX = {
  groundstrokesGlass: 10,
  lobs: 6,
  volleysHalfVolley: 12,
  glassCorners: 4,
  overheads: 4,
} as const;

const DIRECTION_MULTIPLIERS: Record<
  RecommendationType,
  Record<GroupKey, number>
> = {
  BEST_MATCH: {
    groundstrokesGlass: 1,
    lobs: 1,
    volleysHalfVolley: 1,
    glassCorners: 1,
    overheads: 1,
  },

  MORE_CONTROL: {
    groundstrokesGlass: 1.2,
    lobs: 1.3,
    volleysHalfVolley: 1.1,
    glassCorners: 1.3,
    overheads: 0.65,
  },

  MORE_ATTACK: {
    groundstrokesGlass: 0.85,
    lobs: 0.6,
    volleysHalfVolley: 1.3,
    glassCorners: 0.7,
    overheads: 1.6,
  },
};

function positiveSignal(score: number): number {
  return Math.max(0, score) / 100;
}

function evidenceForGroup(
  mould: MouldDnaProfile,
  group: GroupKey,
): number {
  if (group === "groundstrokesGlass") {
    return (
      mould.entered.ground /
      EVIDENCE_MAX.groundstrokesGlass
    );
  }

  if (group === "lobs") {
    return (
      mould.entered.lob /
      EVIDENCE_MAX.lobs
    );
  }

  if (group === "volleysHalfVolley") {
    return (
      mould.entered.volley /
      EVIDENCE_MAX.volleysHalfVolley
    );
  }

  if (group === "glassCorners") {
    return (
      mould.entered.corner /
      EVIDENCE_MAX.glassCorners
    );
  }

  return (
    mould.entered.overhead /
    EVIDENCE_MAX.overheads
  );
}

/**
 * Group scores may contain estimated values.
 *
 * A group with no direct entered evidence contributes
 * no directional claim beyond the fully comparable
 * common score.
 *
 * As real evidence increases, the group score is
 * allowed to move further away from that baseline.
 */
function evidenceAdjustedGroupScore(
  mould: MouldDnaProfile,
  group: GroupKey,
): number {
  const evidence = evidenceForGroup(
    mould,
    group,
  );

  return (
    mould.commonScore +
    evidence *
      (mould[group] - mould.commonScore)
  );
}

function getPlayerGroupWeights(
  playerDna: PlayerDnaResult,
  recommendationType: RecommendationType,
): Record<GroupKey, number> {
  const control = positiveSignal(
    playerDna.control.score,
  );

  const forgiveness = positiveSignal(
    playerDna.forgiveness.score,
  );

  const manoeuvrability = positiveSignal(
    playerDna.manoeuvrability.score,
  );

  const stability = positiveSignal(
    playerDna.stability.score,
  );

  const powerAssistance = positiveSignal(
    playerDna.powerAssistance.score,
  );

  const spin = positiveSignal(
    playerDna.spin.score,
  );

  const base: Record<GroupKey, number> = {
    groundstrokesGlass:
      1 +
      control * 0.6 +
      stability * 0.3,

    lobs:
      1 +
      control * 0.5 +
      forgiveness * 0.5 +
      powerAssistance * 0.25,

    volleysHalfVolley:
      1 +
      manoeuvrability * 0.45 +
      stability * 0.45 +
      control * 0.35,

    glassCorners:
      1 +
      forgiveness * 0.65 +
      control * 0.35 +
      manoeuvrability * 0.2,

    overheads:
      1 +
      stability * 0.35 +
      spin * 0.25 +
      powerAssistance * 0.4,
  };

  const direction =
    DIRECTION_MULTIPLIERS[recommendationType];

  return {
    groundstrokesGlass:
      base.groundstrokesGlass *
      direction.groundstrokesGlass,

    lobs:
      base.lobs *
      direction.lobs,

    volleysHalfVolley:
      base.volleysHalfVolley *
      direction.volleysHalfVolley,

    glassCorners:
      base.glassCorners *
      direction.glassCorners,

    overheads:
      base.overheads *
      direction.overheads,
  };
}

function weightedAverage(
  values: Record<GroupKey, number>,
  weights: Record<GroupKey, number>,
): number {
  const groups = Object.keys(
    values,
  ) as GroupKey[];

  const totalWeight = groups.reduce(
    (sum, group) => sum + weights[group],
    0,
  );

  return groups.reduce(
    (sum, group) =>
      sum +
      values[group] * weights[group],
    0,
  ) / totalWeight;
}

export function rankMouldsForPlayer({
  playerDna,
  recommendationType,
  preferredShapes,
  candidates,
}: {
  playerDna: PlayerDnaResult;
  recommendationType: RecommendationType;

  preferredShapes: readonly MouldShapeValue[];

  candidates: readonly MouldCandidateMetadata[];
}): RankedMould[] {
  const metadataByName = new Map(
    candidates.map((candidate) => [
      candidate.name.toLowerCase(),
      candidate,
    ]),
  );

  const groupWeights =
    getPlayerGroupWeights(
      playerDna,
      recommendationType,
    );

  return MOULD_DNA_V1_0
    .map((mould): RankedMould | null => {
      const metadata = metadataByName.get(
        mould.name.toLowerCase(),
      );

      if (!metadata) {
        return null;
      }

      const adjustedGroups = {
        groundstrokesGlass:
          evidenceAdjustedGroupScore(
            mould,
            "groundstrokesGlass",
          ),

        lobs: evidenceAdjustedGroupScore(
          mould,
          "lobs",
        ),

        volleysHalfVolley:
          evidenceAdjustedGroupScore(
            mould,
            "volleysHalfVolley",
          ),

        glassCorners:
          evidenceAdjustedGroupScore(
            mould,
            "glassCorners",
          ),

        overheads:
          evidenceAdjustedGroupScore(
            mould,
            "overheads",
          ),
      };

      const personalisedCourtScore =
        weightedAverage(
          adjustedGroups,
          groupWeights,
        );

      const testedPerformanceScore =
        mould.commonScore;

      const evidenceConfidence =
        (
          mould.entered.ground +
          mould.entered.lob +
          mould.entered.volley +
          mould.entered.corner +
          mould.entered.overhead
        ) / 36;

      const continuityBonus =
        metadata.shape &&
        preferredShapes.includes(
          metadata.shape,
        )
          ? 2
          : 0;

      /**
       * 60% = universally comparable tested score.
       * 40% = evidence-adjusted personalised court score.
       *
       * Scores are converted from the FLO Lab 0–5
       * scale to 0–100 before the small continuity
       * bonus is applied.
       */
      const score =
        testedPerformanceScore * 20 * 0.6 +
        personalisedCourtScore * 20 * 0.4 +
        continuityBonus;

      return {
        name: mould.name,
        shape: metadata.shape,

        score,
        testedPerformanceScore:
          testedPerformanceScore * 20,

        personalisedCourtScore:
          personalisedCourtScore * 20,

        continuityBonus,
        evidenceConfidence,

        adjustedGroups,
      };
    })
    .filter(
      (mould): mould is RankedMould =>
        mould !== null,
    )
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }

      if (
        b.evidenceConfidence !==
        a.evidenceConfidence
      ) {
        return (
          b.evidenceConfidence -
          a.evidenceConfidence
        );
      }

      return a.name.localeCompare(b.name);
    });
}
