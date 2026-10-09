export const DNA_DIMENSIONS = [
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

export type DnaDimension = (typeof DNA_DIMENSIONS)[number];

export const RESPONSE_VALUES = [-2, -1, 0, 1, 2] as const;

export type ResponseValue = (typeof RESPONSE_VALUES)[number];

export const RESPONSE_LABELS = {
  "-2": "Strongly Disagree",
  "-1": "Disagree",
  "0": "Not Sure",
  "1": "Agree",
  "2": "Strongly Agree",
} as const satisfies Record<`${ResponseValue}`, string>;

export type QuestionId =
  `Q${"01" | "02" | "03" | "04" | "05" | "06" | "07" | "08" | "09" |
       "10" | "11" | "12" | "13" | "14" | "15" | "16" | "17" | "18" | "19" |
       "20" | "21" | "22" | "23" | "24" | "25" | "26" | "27" | "28" | "29" |
       "30" | "31" | "32" | "33" | "34" | "35" | "36" | "37" | "38" | "39" |
       "40" | "41" | "42" | "43" | "44" | "45" | "46" | "47" | "48"}`;

export type DimensionEffects = Record<DnaDimension, number>;

export interface QuestionnaireQuestion {
  id: QuestionId;
  section: string;
  statement: string;
  signalWeight: 1 | 2 | 3;
  effects: DimensionEffects;
}

export interface DnaResponse {
  questionId: QuestionId;
  value: ResponseValue;
}

export type DnaInterpretation =
  | "Strong increase"
  | "Moderate increase"
  | "Mild increase"
  | "Neutral / unresolved"
  | "Mild decrease"
  | "Moderate decrease"
  | "Strong decrease";

export interface DimensionResult {
  score: number;
  confidence: number;
  rawScore: number;
  theoreticalMax: number;
  interpretation: DnaInterpretation;
}

export type PlayerDnaResult = Record<DnaDimension, DimensionResult>;

export interface BehaviourFlagResult {
  flag: string;
  score: number;
  evidenceCount: number;
}

export interface EngineVersions {
  engine: string;
  questionnaire: string;
  questionMatrix: string;
  componentDna: string;
  mouldDna: string | null;
  durabilityModel: string;
  behaviourRules: string;
  alternativeModel: string;
}

export const COMPONENT_GROUPS = [
  "Foam",
  "Face",
  "Internal",
  "Texture",
  "Holes",
  "Weight",
] as const;

export type ComponentGroup = (typeof COMPONENT_GROUPS)[number];

export type DurabilityScore = -3 | -2 | -1 | 0 | 1 | 2 | 3;

export interface ComponentDnaOption {
  group: ComponentGroup;
  option: string;
  effects: DimensionEffects;
  durability: DurabilityScore;
  notes: string;
}

export interface BuildComponentSelection {
  foam: string;
  face: string;
  internal: string;
  texture: string;
  holes: string;
  weight: string;
}

export interface BuildDnaResult {
  components: BuildComponentSelection;
  rawEffects: DimensionEffects;
  dna: Record<DnaDimension, number>;
  durability: number;
}

export interface BuildScoreResult {
  playerMatch: number;
  durabilityAdjustment: number;
  finalScore: number;
}

export interface BuildUniverseEntry extends BuildDnaResult {
  buildId: string;
}

export interface RankedBuild extends BuildUniverseEntry {
  rank: number;
  score: BuildScoreResult;
}

export type RecommendationType =
  | "BEST_MATCH"
  | "MORE_CONTROL"
  | "MORE_ATTACK";

export interface StructuredRecommendation {
  type: RecommendationType;
  build: RankedBuild;
  componentChangesFromBest: number;
}
