import type { QuestionnaireQuestion, QuestionId } from "./types";

// Source: FLO DNA Engine V1.1 → Question Matrix → LOCKED V1
export const QUESTIONNAIRE_V1_0 = [
  {
    id: "Q01", section: "Swing",
    statement: "My swing is generally short and compact.",
    signalWeight: 3,
    effects: { rebound: 3, faceStiffness: 0, foamFirmness: -1, forgiveness: 0, manoeuvrability: 2, stability: 0, powerAssistance: 1, control: 0, comfort: 0, spin: 0 },
  },
  {
    id: "Q02", section: "Swing",
    statement: "I have a smooth, flowing swing rather than an explosive one.",
    signalWeight: 2,
    effects: { rebound: 1, faceStiffness: 0, foamFirmness: -1, forgiveness: 0, manoeuvrability: 1, stability: 0, powerAssistance: 1, control: 0, comfort: 0, spin: 0 },
  },
  {
    id: "Q03", section: "Swing",
    statement: "I accelerate the racket hard through the ball.",
    signalWeight: 3,
    effects: { rebound: -2, faceStiffness: 2, foamFirmness: 2, forgiveness: 0, manoeuvrability: -1, stability: 2, powerAssistance: -2, control: 1, comfort: 0, spin: 0 },
  },
  {
    id: "Q04", section: "Swing",
    statement: "I generate plenty of power myself.",
    signalWeight: 3,
    effects: { rebound: -3, faceStiffness: 1, foamFirmness: 1, forgiveness: 0, manoeuvrability: 0, stability: 1, powerAssistance: -3, control: 1, comfort: 0, spin: 0 },
  },
  {
    id: "Q05", section: "Swing",
    statement: "I need the racket to help me generate depth.",
    signalWeight: 3,
    effects: { rebound: 4, faceStiffness: -2, foamFirmness: -3, forgiveness: 0, manoeuvrability: 0, stability: 0, powerAssistance: 3, control: -1, comfort: 0, spin: 0 },
  },
  {
    id: "Q06", section: "Defence",
    statement: "On slower defensive shots I sometimes struggle to get the ball deep enough.",
    signalWeight: 3,
    effects: { rebound: 5, faceStiffness: -1, foamFirmness: -3, forgiveness: 1, manoeuvrability: 0, stability: 0, powerAssistance: 3, control: -1, comfort: 1, spin: 0 },
  },
  {
    id: "Q07", section: "Swing",
    statement: "When I accelerate hard, my racket can feel too soft or vague.",
    signalWeight: 3,
    effects: { rebound: -2, faceStiffness: 4, foamFirmness: 4, forgiveness: 0, manoeuvrability: 0, stability: 2, powerAssistance: -1, control: 2, comfort: 0, spin: 0 },
  },
  {
    id: "Q08", section: "Timing",
    statement: "I like taking the ball early.",
    signalWeight: 2,
    effects: { rebound: 0, faceStiffness: 0, foamFirmness: 0, forgiveness: 0, manoeuvrability: 3, stability: 0, powerAssistance: 0, control: 1, comfort: 0, spin: 0 },
  },
  {
    id: "Q09", section: "Position",
    statement: "After serving I normally move straight towards the net.",
    signalWeight: 2,
    effects: { rebound: 0, faceStiffness: 0, foamFirmness: 0, forgiveness: 0, manoeuvrability: 1, stability: 0, powerAssistance: 0, control: 0, comfort: 0, spin: 0 },
  },
  {
    id: "Q10", section: "Position",
    statement: "Once I get to the net, I work hard to stay there.",
    signalWeight: 2,
    effects: { rebound: 0, faceStiffness: 0, foamFirmness: 0, forgiveness: 0, manoeuvrability: 1, stability: 1, powerAssistance: 0, control: 1, comfort: 0, spin: 0 },
  },
  {
    id: "Q11", section: "Position",
    statement: "I often volley from around the service line.",
    signalWeight: 2,
    effects: { rebound: 1, faceStiffness: 0, foamFirmness: 0, forgiveness: 1, manoeuvrability: 1, stability: 2, powerAssistance: 0, control: 1, comfort: 0, spin: 0 },
  },
  {
    id: "Q12", section: "Position",
    statement: "Quick exchanges at the net are a big part of my game.",
    signalWeight: 3,
    effects: { rebound: 0, faceStiffness: 0, foamFirmness: 0, forgiveness: 0, manoeuvrability: 4, stability: 1, powerAssistance: 0, control: 0, comfort: 0, spin: 0 },
  },
  {
    id: "Q13", section: "Position",
    statement: "I spend a lot of points playing from the back half of the court.",
    signalWeight: 2,
    effects: { rebound: 1, faceStiffness: 0, foamFirmness: -1, forgiveness: 1, manoeuvrability: 0, stability: 0, powerAssistance: 1, control: 0, comfort: 0, spin: 0 },
  },
  {
    id: "Q14", section: "Glass",
    statement: "I prefer taking the ball before it reaches the back glass.",
    signalWeight: 2,
    effects: { rebound: 0, faceStiffness: 0, foamFirmness: 0, forgiveness: 0, manoeuvrability: 2, stability: 0, powerAssistance: 0, control: 1, comfort: 0, spin: 0 },
  },
  {
    id: "Q15", section: "Glass",
    statement: "I am comfortable defending after the ball rebounds from the back glass.",
    signalWeight: 2,
    effects: { rebound: 0, faceStiffness: 0, foamFirmness: 0, forgiveness: 0, manoeuvrability: 0, stability: 0, powerAssistance: 0, control: 0, comfort: 0, spin: 0 },
  },
  {
    id: "Q16", section: "Glass",
    statement: "I regularly use both the back and side glass.",
    signalWeight: 2,
    effects: { rebound: 0, faceStiffness: 0, foamFirmness: 0, forgiveness: 0, manoeuvrability: 0, stability: 0, powerAssistance: 0, control: 0, comfort: 0, spin: 0 },
  },
  {
    id: "Q17", section: "Glass",
    statement: "I sometimes take balls early because I would rather not play them after the glass.",
    signalWeight: 1,
    effects: { rebound: 0, faceStiffness: 0, foamFirmness: 0, forgiveness: 0, manoeuvrability: 1, stability: 0, powerAssistance: 0, control: 0, comfort: 0, spin: 0 },
  },
  {
    id: "Q18", section: "Volley",
    statement: "My volley is usually a short block or controlled punch.",
    signalWeight: 2,
    effects: { rebound: 2, faceStiffness: 0, foamFirmness: -1, forgiveness: 1, manoeuvrability: 2, stability: 1, powerAssistance: 1, control: 1, comfort: 0, spin: 0 },
  },
  {
    id: "Q19", section: "Volley",
    statement: "I like hitting hard drive volleys when the opportunity appears.",
    signalWeight: 3,
    effects: { rebound: -1, faceStiffness: 2, foamFirmness: 2, forgiveness: 0, manoeuvrability: 1, stability: 2, powerAssistance: -1, control: 1, comfort: 0, spin: 0 },
  },
  {
    id: "Q20", section: "Volley",
    statement: "Quick racket movement matters more to me than weight behind the ball.",
    signalWeight: 3,
    effects: { rebound: 0, faceStiffness: 0, foamFirmness: 0, forgiveness: 0, manoeuvrability: 4, stability: -1, powerAssistance: 0, control: 0, comfort: 0, spin: 0 },
  },
  {
    id: "Q21", section: "Volley",
    statement: "My racket sometimes gets pushed around by a hard incoming ball.",
    signalWeight: 3,
    effects: { rebound: -1, faceStiffness: 0, foamFirmness: 0, forgiveness: 0, manoeuvrability: -1, stability: 4, powerAssistance: 0, control: 0, comfort: 0, spin: 0 },
  },
  {
    id: "Q22", section: "Overhead",
    statement: "I regularly use the bandeja to keep my position at the net.",
    signalWeight: 2,
    effects: { rebound: 0, faceStiffness: 0, foamFirmness: 0, forgiveness: 1, manoeuvrability: 1, stability: 1, powerAssistance: 0, control: 3, comfort: 0, spin: 2 },
  },
  {
    id: "Q23", section: "Overhead",
    statement: "I regularly use the víbora as an attacking shot.",
    signalWeight: 2,
    effects: { rebound: 0, faceStiffness: 1, foamFirmness: 1, forgiveness: 0, manoeuvrability: 2, stability: 1, powerAssistance: 0, control: 1, comfort: 0, spin: 4 },
  },
  {
    id: "Q24", section: "Overhead",
    statement: "If the opportunity is there, I like trying to finish with a smash.",
    signalWeight: 2,
    effects: { rebound: 0, faceStiffness: 1, foamFirmness: 1, forgiveness: 0, manoeuvrability: 0, stability: 2, powerAssistance: 0, control: -1, comfort: 0, spin: 0 },
  },
  {
    id: "Q25", section: "Overhead",
    statement: "I prefer placement and maintaining position over maximum overhead power.",
    signalWeight: 2,
    effects: { rebound: -1, faceStiffness: 0, foamFirmness: 0, forgiveness: 1, manoeuvrability: 1, stability: 1, powerAssistance: -2, control: 4, comfort: 0, spin: 1 },
  },
  {
    id: "Q26", section: "Defence",
    statement: "I use the lob frequently when defending.",
    signalWeight: 2,
    effects: { rebound: 0, faceStiffness: 0, foamFirmness: 0, forgiveness: 1, manoeuvrability: 0, stability: 0, powerAssistance: 0, control: 1, comfort: 0, spin: 0 },
  },
  {
    id: "Q27", section: "Defence",
    statement: "I use the lob to regain the net, not only to survive.",
    signalWeight: 2,
    effects: { rebound: 0, faceStiffness: 0, foamFirmness: 0, forgiveness: 1, manoeuvrability: 1, stability: 0, powerAssistance: 0, control: 2, comfort: 0, spin: 0 },
  },
  {
    id: "Q28", section: "Point Style",
    statement: "Under pressure I value getting one more ball back over attacking.",
    signalWeight: 2,
    effects: { rebound: 1, faceStiffness: 0, foamFirmness: 0, forgiveness: 3, manoeuvrability: 2, stability: 1, powerAssistance: 0, control: 2, comfort: 1, spin: 0 },
  },
  {
    id: "Q29", section: "Point Style",
    statement: "I like constructing points patiently.",
    signalWeight: 1,
    effects: { rebound: -1, faceStiffness: 0, foamFirmness: 0, forgiveness: 1, manoeuvrability: 0, stability: 1, powerAssistance: -1, control: 3, comfort: 0, spin: 0 },
  },
  {
    id: "Q30", section: "Point Style",
    statement: "I naturally look for opportunities to finish points quickly.",
    signalWeight: 1,
    effects: { rebound: 0, faceStiffness: 1, foamFirmness: 1, forgiveness: 0, manoeuvrability: 0, stability: 1, powerAssistance: 0, control: -1, comfort: 0, spin: 0 },
  },
  {
    id: "Q31", section: "Contact",
    statement: "I do not always find the centre of the racket.",
    signalWeight: 3,
    effects: { rebound: 0, faceStiffness: 0, foamFirmness: 0, forgiveness: 4, manoeuvrability: 1, stability: 0, powerAssistance: 0, control: 0, comfort: 1, spin: 0 },
  },
  {
    id: "Q32", section: "Contact",
    statement: "Off-centre hits noticeably affect my shots.",
    signalWeight: 3,
    effects: { rebound: 0, faceStiffness: 0, foamFirmness: 0, forgiveness: 4, manoeuvrability: 0, stability: 1, powerAssistance: 0, control: 0, comfort: 1, spin: 0 },
  },
  {
    id: "Q33", section: "Contact",
    statement: "I want the racket to help when contact is not perfect.",
    signalWeight: 3,
    effects: { rebound: 0, faceStiffness: 0, foamFirmness: 0, forgiveness: 5, manoeuvrability: 0, stability: 0, powerAssistance: 0, control: 0, comfort: 1, spin: 0 },
  },
  {
    id: "Q34", section: "Contact",
    statement: "I would accept less forgiveness for more precision on clean contact.",
    signalWeight: 3,
    effects: { rebound: 0, faceStiffness: 1, foamFirmness: 1, forgiveness: -4, manoeuvrability: 0, stability: 0, powerAssistance: 0, control: 3, comfort: 0, spin: 0 },
  },
  {
    id: "Q35", section: "Feel",
    statement: "I prefer a soft and cushioned impact.",
    signalWeight: 3,
    effects: { rebound: 1, faceStiffness: -2, foamFirmness: -4, forgiveness: 1, manoeuvrability: 0, stability: 0, powerAssistance: 0, control: 0, comfort: 4, spin: 0 },
  },
  {
    id: "Q36", section: "Feel",
    statement: "I like feeling the ball stay on the racket slightly.",
    signalWeight: 2,
    effects: { rebound: 1, faceStiffness: -2, foamFirmness: -2, forgiveness: 0, manoeuvrability: 0, stability: 0, powerAssistance: 0, control: 0, comfort: 1, spin: 0 },
  },
  {
    id: "Q37", section: "Feel",
    statement: "I dislike a hard sensation when I do not strike perfectly.",
    signalWeight: 3,
    effects: { rebound: 0, faceStiffness: -2, foamFirmness: -3, forgiveness: 2, manoeuvrability: 0, stability: 0, powerAssistance: 0, control: 0, comfort: 3, spin: 0 },
  },
  {
    id: "Q38", section: "Feel",
    statement: "I dislike rackets that feel too soft or vague.",
    signalWeight: 3,
    effects: { rebound: -2, faceStiffness: 4, foamFirmness: 4, forgiveness: 0, manoeuvrability: 0, stability: 2, powerAssistance: -1, control: 2, comfort: -1, spin: 0 },
  },
  {
    id: "Q39", section: "Feel",
    statement: "I like plenty of feedback through the racket.",
    signalWeight: 2,
    effects: { rebound: 0, faceStiffness: 1, foamFirmness: 1, forgiveness: 0, manoeuvrability: 0, stability: 0, powerAssistance: 0, control: 0, comfort: -1, spin: 0 },
  },
  {
    id: "Q40", section: "Handling",
    statement: "Head-heavy rackets tire me during a match.",
    signalWeight: 3,
    effects: { rebound: 0, faceStiffness: 0, foamFirmness: 0, forgiveness: 0, manoeuvrability: 2, stability: -1, powerAssistance: 0, control: 0, comfort: 1, spin: 0 },
  },
  {
    id: "Q41", section: "Handling",
    statement: "I like a little extra weight towards the head.",
    signalWeight: 3,
    effects: { rebound: 0, faceStiffness: 0, foamFirmness: 0, forgiveness: 0, manoeuvrability: -2, stability: 2, powerAssistance: 0, control: 0, comfort: 0, spin: 0 },
  },
  {
    id: "Q42", section: "Handling",
    statement: "Stability matters more to me than having the lightest racket possible.",
    signalWeight: 3,
    effects: { rebound: 0, faceStiffness: 0, foamFirmness: 0, forgiveness: 0, manoeuvrability: -2, stability: 4, powerAssistance: 0, control: 0, comfort: 0, spin: 0 },
  },
  {
    id: "Q43", section: "Handling",
    statement: "My racket feels cumbersome during quick exchanges.",
    signalWeight: 3,
    effects: { rebound: 0, faceStiffness: 0, foamFirmness: 0, forgiveness: 0, manoeuvrability: 5, stability: -1, powerAssistance: 0, control: 0, comfort: 0, spin: 0 },
  },
  {
    id: "Q44", section: "Handling",
    statement: "My racket becomes tiring as the match progresses.",
    signalWeight: 3,
    effects: { rebound: 0, faceStiffness: 0, foamFirmness: 0, forgiveness: 0, manoeuvrability: 3, stability: -1, powerAssistance: 0, control: 0, comfort: 2, spin: 0 },
  },
  {
    id: "Q45", section: "Sweet Spot",
    statement: "I want a larger usable hitting area.",
    signalWeight: 3,
    effects: { rebound: 0, faceStiffness: 0, foamFirmness: 0, forgiveness: 5, manoeuvrability: 0, stability: 0, powerAssistance: 0, control: 0, comfort: 0, spin: 0 },
  },
  {
    id: "Q46", section: "Spin",
    statement: "Spin is an important part of how I play.",
    signalWeight: 2,
    effects: { rebound: 0, faceStiffness: 0, foamFirmness: 0, forgiveness: 0, manoeuvrability: 0, stability: 0, powerAssistance: 0, control: 0, comfort: 0, spin: 5 },
  },
  {
    id: "Q47", section: "Intent",
    statement: "I want noticeably more power than my present racket.",
    signalWeight: 2,
    effects: { rebound: 3, faceStiffness: -1, foamFirmness: -2, forgiveness: 0, manoeuvrability: 0, stability: 0, powerAssistance: 4, control: -1, comfort: 0, spin: 0 },
  },
  {
    id: "Q48", section: "Intent",
    statement: "I basically love my current racket and want to refine it rather than change it.",
    signalWeight: 1,
    effects: { rebound: 0, faceStiffness: 0, foamFirmness: 0, forgiveness: 0, manoeuvrability: 0, stability: 0, powerAssistance: 0, control: 0, comfort: 0, spin: 0 },
  },
] as const satisfies readonly QuestionnaireQuestion[];

export const QUESTIONNAIRE_BY_ID = Object.fromEntries(
  QUESTIONNAIRE_V1_0.map((question) => [question.id, question]),
) as Record<QuestionId, (typeof QUESTIONNAIRE_V1_0)[number]>;

export function getQuestionById(id: QuestionId) {
  return QUESTIONNAIRE_BY_ID[id];
}
