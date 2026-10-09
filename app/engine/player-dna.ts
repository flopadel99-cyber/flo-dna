import { QUESTIONNAIRE_V1_0 } from "./questionnaire";
import {
  DNA_DIMENSIONS,
  type DimensionResult,
  type DnaDimension,
  type DnaInterpretation,
  type DnaResponse,
  type PlayerDnaResult,
  type QuestionId,
  type ResponseValue,
} from "./types";

export function interpretDnaScore(
  score: number,
): DnaInterpretation {
  if (score >= 60) return "Strong increase";
  if (score >= 25) return "Moderate increase";
  if (score >= 10) return "Mild increase";
  if (score > -10) return "Neutral / unresolved";
  if (score > -25) return "Mild decrease";
  if (score > -60) return "Moderate decrease";
  return "Strong decrease";
}

function buildResponseMap(
  responses: readonly DnaResponse[],
): Map<QuestionId, ResponseValue> {
  const responseMap = new Map<QuestionId, ResponseValue>();

  for (const response of responses) {
    if (responseMap.has(response.questionId)) {
      throw new Error(
        `Duplicate FLO DNA response for ${response.questionId}.`,
      );
    }

    responseMap.set(response.questionId, response.value);
  }

  const missingQuestions = QUESTIONNAIRE_V1_0
    .filter((question) => !responseMap.has(question.id))
    .map((question) => question.id);

  if (missingQuestions.length > 0) {
    throw new Error(
      `FLO DNA calculation requires all 48 responses. Missing: ${missingQuestions.join(", ")}`,
    );
  }

  return responseMap;
}

function calculateDimension(
  dimension: DnaDimension,
  responseMap: ReadonlyMap<QuestionId, ResponseValue>,
): DimensionResult {
  const linkedQuestions = QUESTIONNAIRE_V1_0.filter(
    (question) => question.effects[dimension] !== 0,
  );

  let rawScore = 0;
  let theoreticalMax = 0;
  let answerStrengthTotal = 0;
  let contributionMagnitude = 0;

  for (const question of linkedQuestions) {
    const response = responseMap.get(question.id);

    if (response === undefined) {
      throw new Error(`Missing FLO DNA response for ${question.id}.`);
    }

    const effect = question.effects[dimension];
    const weightedContribution =
      response * question.signalWeight * effect;

    rawScore += weightedContribution;

    theoreticalMax +=
      2 * question.signalWeight * Math.abs(effect);

    answerStrengthTotal += Math.abs(response) / 2;

    contributionMagnitude += Math.abs(weightedContribution);
  }

  const score =
    theoreticalMax === 0
      ? 0
      : (100 * rawScore) / theoreticalMax;

  const answerStrength =
    linkedQuestions.length === 0
      ? 0
      : answerStrengthTotal / linkedQuestions.length;

  const directionalConsistency =
    contributionMagnitude === 0
      ? 0
      : Math.abs(rawScore) / contributionMagnitude;

  const confidence =
    100 *
    (
      0.4 * answerStrength +
      0.6 * directionalConsistency
    );

  return {
    score,
    confidence,
    rawScore,
    theoreticalMax,
    interpretation: interpretDnaScore(score),
  };
}

export function calculatePlayerDna(
  responses: readonly DnaResponse[],
): PlayerDnaResult {
  const responseMap = buildResponseMap(responses);

  const result = {} as PlayerDnaResult;

  for (const dimension of DNA_DIMENSIONS) {
    result[dimension] = calculateDimension(
      dimension,
      responseMap,
    );
  }

  return result;
}
