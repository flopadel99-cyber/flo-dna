export interface MouldDnaProfile {
  name: string;

  commonScore: number;
  commonT: number;
  commonA: number;

  groundstrokesGlass: number;
  lobs: number;
  volleysHalfVolley: number;
  glassCorners: number;
  overheads: number;

  fullScore: number;

  entered: {
    ground: number;
    lob: number;
    volley: number;
    corner: number;
    overhead: number;
  };
}

/**
 * FLO Mould DNA V1.0
 *
 * Source:
 * FLO Lab racket-test scorecard.
 *
 * T = Tariq.
 * A = Aryan.
 * Court scores use a 0–5 scale.
 *
 * The common score is based on the universally
 * recorded comparison shots.
 *
 * Group/full scores may include estimated values,
 * so evidence counts are preserved explicitly and
 * must be considered by the mould-ranking model.
 *
 * Only the current canonical 20 FLO moulds are
 * included here.
 */
export const MOULD_DNA_V1_0 = [
  {
    name: "3 EYE",
    commonScore: 4.44,
    commonT: 4.13,
    commonA: 4.75,
    groundstrokesGlass: 4.4,
    lobs: 4.5,
    volleysHalfVolley: 4.46,
    glassCorners: 4.19,
    overheads: 3.63,
    fullScore: 4.33,
    entered: {
      ground: 10,
      lob: 5,
      volley: 0,
      corner: 0,
      overhead: 0,
    },
  },
  {
    name: "Assassin",
    commonScore: 3.81,
    commonT: 4.25,
    commonA: 3.38,
    groundstrokesGlass: 3.68,
    lobs: 3.75,
    volleysHalfVolley: 3.92,
    glassCorners: 3.63,
    overheads: 3,
    fullScore: 3.69,
    entered: {
      ground: 8,
      lob: 6,
      volley: 12,
      corner: 4,
      overhead: 4,
    },
  },
  {
    name: "Assassin 2",
    commonScore: 4.25,
    commonT: 4,
    commonA: 4.5,
    groundstrokesGlass: 4.35,
    lobs: 4.33,
    volleysHalfVolley: 4.58,
    glassCorners: 4.19,
    overheads: 3.5,
    fullScore: 4.31,
    entered: {
      ground: 10,
      lob: 6,
      volley: 0,
      corner: 0,
      overhead: 0,
    },
  },
  {
    name: "Bull Assassin",
    commonScore: 4.06,
    commonT: 4,
    commonA: 4.13,
    groundstrokesGlass: 4,
    lobs: 4.25,
    volleysHalfVolley: 4.23,
    glassCorners: 4.06,
    overheads: 3.25,
    fullScore: 4.04,
    entered: {
      ground: 10,
      lob: 6,
      volley: 0,
      corner: 0,
      overhead: 0,
    },
  },
  {
    name: "Carboro",
    commonScore: 4.19,
    commonT: 3.88,
    commonA: 4.5,
    groundstrokesGlass: 4.22,
    lobs: 4.5,
    volleysHalfVolley: 4.35,
    glassCorners: 4.13,
    overheads: 3.5,
    fullScore: 4.22,
    entered: {
      ground: 9,
      lob: 5,
      volley: 0,
      corner: 0,
      overhead: 0,
    },
  },
  {
    name: "Diamond",
    commonScore: 4.25,
    commonT: 4,
    commonA: 4.5,
    groundstrokesGlass: 4.25,
    lobs: 4.5,
    volleysHalfVolley: 4.48,
    glassCorners: 4.25,
    overheads: 3.25,
    fullScore: 4.26,
    entered: {
      ground: 10,
      lob: 6,
      volley: 0,
      corner: 0,
      overhead: 0,
    },
  },
  {
    name: "DIVA",
    commonScore: 4.06,
    commonT: 4.25,
    commonA: 3.88,
    groundstrokesGlass: 4.1,
    lobs: 3.75,
    volleysHalfVolley: 4.21,
    glassCorners: 3.94,
    overheads: 3.13,
    fullScore: 3.95,
    entered: {
      ground: 10,
      lob: 4,
      volley: 0,
      corner: 0,
      overhead: 0,
    },
  },
  {
    name: "ESBAN",
    commonScore: 4.5,
    commonT: 4.63,
    commonA: 4.38,
    groundstrokesGlass: 4.61,
    lobs: 4.23,
    volleysHalfVolley: 4.71,
    glassCorners: 4.38,
    overheads: 3.5,
    fullScore: 4.43,
    entered: {
      ground: 10,
      lob: 6,
      volley: 0,
      corner: 0,
      overhead: 0,
    },
  },
  {
    name: "FLO Airo",
    commonScore: 4.5,
    commonT: 4.63,
    commonA: 4.38,
    groundstrokesGlass: 4.6,
    lobs: 4.5,
    volleysHalfVolley: 4.75,
    glassCorners: 4.5,
    overheads: 3.5,
    fullScore: 4.5,
    entered: {
      ground: 10,
      lob: 6,
      volley: 0,
      corner: 0,
      overhead: 0,
    },
  },
  {
    name: "FLO Diamond",
    commonScore: 4.19,
    commonT: 4.13,
    commonA: 4.25,
    groundstrokesGlass: 4.2,
    lobs: 4.5,
    volleysHalfVolley: 4.4,
    glassCorners: 4.31,
    overheads: 3.13,
    fullScore: 4.21,
    entered: {
      ground: 10,
      lob: 6,
      volley: 0,
      corner: 0,
      overhead: 0,
    },
  },
  {
    name: "FLO Round",
    commonScore: 4.19,
    commonT: 4.13,
    commonA: 4.25,
    groundstrokesGlass: 4.33,
    lobs: 4.67,
    volleysHalfVolley: 4.56,
    glassCorners: 4.44,
    overheads: 3.25,
    fullScore: 4.35,
    entered: {
      ground: 8,
      lob: 6,
      volley: 0,
      corner: 0,
      overhead: 0,
    },
  },
  {
    name: "Fusion",
    commonScore: 4.33,
    commonT: 4.4,
    commonA: 4.25,
    groundstrokesGlass: 4.21,
    lobs: 4.25,
    volleysHalfVolley: 4.29,
    glassCorners: 4.06,
    overheads: 3.5,
    fullScore: 4.15,
    entered: {
      ground: 10,
      lob: 5,
      volley: 0,
      corner: 0,
      overhead: 0,
    },
  },
  {
    name: "Hybrid",
    commonScore: 4.19,
    commonT: 3.88,
    commonA: 4.5,
    groundstrokesGlass: 4.13,
    lobs: 4.5,
    volleysHalfVolley: 4.46,
    glassCorners: 4.25,
    overheads: 3.25,
    fullScore: 4.22,
    entered: {
      ground: 10,
      lob: 6,
      volley: 0,
      corner: 0,
      overhead: 0,
    },
  },
  {
    name: "Inferno",
    commonScore: 3.88,
    commonT: 3.88,
    commonA: 3.88,
    groundstrokesGlass: 4.1,
    lobs: 3.75,
    volleysHalfVolley: 4.17,
    glassCorners: 3.75,
    overheads: 3,
    fullScore: 3.9,
    entered: {
      ground: 10,
      lob: 4,
      volley: 0,
      corner: 0,
      overhead: 0,
    },
  },
  {
    name: "Renegade",
    commonScore: 4.13,
    commonT: 3.88,
    commonA: 4.38,
    groundstrokesGlass: 4.05,
    lobs: 4.23,
    volleysHalfVolley: 4.23,
    glassCorners: 4.06,
    overheads: 3.38,
    fullScore: 4.07,
    entered: {
      ground: 10,
      lob: 6,
      volley: 0,
      corner: 0,
      overhead: 0,
    },
  },
  {
    name: "Round",
    commonScore: 3.94,
    commonT: 3.88,
    commonA: 4,
    groundstrokesGlass: 3.95,
    lobs: 4,
    volleysHalfVolley: 4.27,
    glassCorners: 4,
    overheads: 2.88,
    fullScore: 3.95,
    entered: {
      ground: 10,
      lob: 4,
      volley: 0,
      corner: 0,
      overhead: 0,
    },
  },
  {
    name: "Spectrum",
    commonScore: 3.5,
    commonT: 3.75,
    commonA: 3.25,
    groundstrokesGlass: 3.55,
    lobs: 3,
    volleysHalfVolley: 3.63,
    glassCorners: 3.25,
    overheads: 2.5,
    fullScore: 3.33,
    entered: {
      ground: 9,
      lob: 6,
      volley: 0,
      corner: 0,
      overhead: 0,
    },
  },
  {
    name: "Strike",
    commonScore: 4.5,
    commonT: 4.25,
    commonA: 4.75,
    groundstrokesGlass: 4.38,
    lobs: 4.33,
    volleysHalfVolley: 4.52,
    glassCorners: 4.25,
    overheads: 3.63,
    fullScore: 4.32,
    entered: {
      ground: 10,
      lob: 6,
      volley: 0,
      corner: 0,
      overhead: 0,
    },
  },
  {
    name: "V400",
    commonScore: 2.75,
    commonT: 2.88,
    commonA: 2.63,
    groundstrokesGlass: 2.95,
    lobs: 1.75,
    volleysHalfVolley: 3,
    glassCorners: 2.5,
    overheads: 1.25,
    fullScore: 2.53,
    entered: {
      ground: 9,
      lob: 6,
      volley: 0,
      corner: 0,
      overhead: 0,
    },
  },
  {
    name: "Winner",
    commonScore: 4.05,
    commonT: 4.22,
    commonA: 3.88,
    groundstrokesGlass: 4,
    lobs: 4.4,
    volleysHalfVolley: 4.33,
    glassCorners: 4.13,
    overheads: 3.25,
    fullScore: 4.11,
    entered: {
      ground: 9,
      lob: 6,
      volley: 0,
      corner: 0,
      overhead: 0,
    },
  },
] as const satisfies readonly MouldDnaProfile[];

export function getMouldDnaProfile(
  name: string,
): MouldDnaProfile | undefined {
  return MOULD_DNA_V1_0.find(
    (mould) =>
      mould.name.toLowerCase() ===
      name.toLowerCase(),
  );
}
