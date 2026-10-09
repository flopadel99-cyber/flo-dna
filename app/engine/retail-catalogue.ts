export type RetailRacketShape =
  | "Diamond"
  | "Round"
  | "Teardrop";

export interface RetailRacketSpec {
  id: string;
  name: string;
  series: "Rise" | "Pulse" | "Edge";

  shape: RetailRacketShape;

  face:
    | "Fibreglass"
    | "50/50 Carbon"
    | "3K Carbon"
    | "12K Carbon"
    | "18K Carbon"
    | "24K Carbon"
    | "Forged Carbon";

  foam:
    | "Soft EVA"
    | "Medium EVA"
    | "Hard EVA"
    | "Soft–Hard–Soft"
    | "Hard–Soft–Hard";

  internal:
    | "Standard"
    | "FLO Core"
    | "FLO Air"
    | "FLO Shock"
    | null;

  texture:
    | "Smooth"
    | "3DX Spin"
    | null;

  holes:
    | "1"
    | "12"
    | "24"
    | "36"
    | "48"
    | "53"
    | null;

  weight:
    | "360–362 g"
    | "363–365 g"
    | "366–369 g"
    | "370–372 g"
    | "373–375 g"
    | null;

  finish?: "Matte" | "Shiny" | null;
  balance?: string | null;

  shopifyHandle?: string | null;
}

export const FLO_RETAIL_RACKETS: readonly RetailRacketSpec[] = [
  {
    id: "rise-1",
    name: "Rise 1.0",
    series: "Rise",
    shape: "Diamond",
    face: "Fibreglass",
    foam: "Soft EVA",
    internal: null,
    texture: null,
    holes: null,
    weight: null,
    finish: null,
    balance: null,
    shopifyHandle: null,
  },

  {
    id: "rise-sync",
    name: "Rise Sync",
    series: "Rise",
    shape: "Diamond",
    face: "50/50 Carbon",
    foam: "Soft EVA",
    internal: null,
    texture: null,
    holes: null,
    weight: null,
    finish: null,
    balance: null,
    shopifyHandle: null,
  },

  {
    id: "rise-flow",
    name: "Rise Flow",
    series: "Rise",
    shape: "Round",
    face: "50/50 Carbon",
    foam: "Soft EVA",
    internal: "FLO Core",
    texture: "Smooth",
    holes: null,
    weight: null,
    finish: null,
    balance: null,
    shopifyHandle: null,
  },

  {
    id: "pulse-1",
    name: "Pulse 1.0",
    series: "Pulse",
    shape: "Diamond",
    face: "12K Carbon",
    foam: "Soft EVA",
    internal: "FLO Air",
    texture: null,
    holes: null,
    weight: null,
    finish: null,
    balance: null,
    shopifyHandle: null,
  },

  {
    id: "pulse-focus",
    name: "Pulse Focus",
    series: "Pulse",
    shape: "Diamond",
    face: "12K Carbon",
    foam: "Soft EVA",
    internal: "FLO Core",
    texture: "3DX Spin",
    holes: null,
    weight: null,
    finish: "Matte",
    balance: null,
    shopifyHandle: null,
  },

  {
    id: "pulse-echo",
    name: "Pulse Echo",
    series: "Pulse",
    shape: "Round",
    face: "12K Carbon",
    foam: "Soft EVA",
    internal: "FLO Core",
    texture: "3DX Spin",
    holes: null,
    weight: null,
    finish: "Matte",
    balance: null,
    shopifyHandle: null,
  },

  {
    id: "pulse-forged-carbon",
    name: "Pulse Forged Carbon",
    series: "Pulse",
    shape: "Diamond",
    face: "Forged Carbon",
    foam: "Soft EVA",
    internal: "FLO Core",
    texture: "3DX Spin",
    holes: null,
    weight: null,
    finish: "Shiny",
    balance: "Medium High",
    shopifyHandle: null,
  },

  {
    id: "edge-1",
    name: "Edge 1.0",
    series: "Edge",
    shape: "Diamond",
    face: "24K Carbon",
    foam: "Soft EVA",
    internal: "FLO Air",
    texture: null,
    holes: null,
    weight: null,
    finish: null,
    balance: null,
    shopifyHandle: null,
  },

  {
    id: "edge-control",
    name: "Edge Control",
    series: "Edge",
    shape: "Diamond",
    face: "18K Carbon",
    foam: "Soft EVA",
    internal: null,
    texture: null,
    holes: null,
    weight: null,
    finish: null,
    balance: "Medium High",
    shopifyHandle: null,
  },
] as const;
