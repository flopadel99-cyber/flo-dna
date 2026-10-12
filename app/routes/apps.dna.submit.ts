import type { MouldShape } from "@prisma/client";
import type { ActionFunctionArgs } from "react-router";

import prisma from "../db.server";
import { executeDnaEngineRun } from "../engine/engine-run.server";
import { QUESTIONNAIRE_V1_0 } from "../engine/questionnaire";
import type {
  DnaResponse,
  ResponseValue,
} from "../engine/types";
import { ENGINE_VERSIONS } from "../engine/versions";
import { authenticate } from "../shopify.server";

type DnaSubmissionPayload = {
  firstName?: unknown;
  lastName?: unknown;
  email?: unknown;
  country?: unknown;
  preferredShapes?: unknown;
  responses?: unknown;
};

const VALID_RESPONSE_VALUES = new Set<ResponseValue>([
  -2,
  -1,
  0,
  1,
  2,
]);

const VALID_MOULD_SHAPES = new Set<MouldShape>([
  "ROUND",
  "TEARDROP",
  "DIAMOND",
]);

export async function action({
  request,
}: ActionFunctionArgs) {
  await authenticate.public.appProxy(request);

  let payload: DnaSubmissionPayload;

  try {
    const contentType =
      request.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      payload = await request.json();
    } else {
      const formData = await request.formData();
      const rawPayload = formData.get("payload");

      if (typeof rawPayload !== "string") {
        throw new Error("Missing form payload.");
      }

      payload = JSON.parse(rawPayload);
    }
  } catch {
    return Response.json(
      {
        ok: false,
        error: "Invalid submission payload.",
      },
      { status: 400 },
    );
  }

  const firstName =
    typeof payload.firstName === "string"
      ? payload.firstName.trim()
      : "";

  const lastName =
    typeof payload.lastName === "string"
      ? payload.lastName.trim()
      : "";

  const email =
    typeof payload.email === "string"
      ? payload.email.trim().toLowerCase()
      : "";

  const country =
    typeof payload.country === "string"
      ? payload.country.trim()
      : "";

  let preferredShapes: MouldShape[] = [];

  if (payload.preferredShapes !== undefined) {
    if (
      !Array.isArray(payload.preferredShapes) ||
      payload.preferredShapes.some(
        (shape) =>
          typeof shape !== "string" ||
          !VALID_MOULD_SHAPES.has(shape as MouldShape),
      )
    ) {
      return Response.json(
        {
          ok: false,
          error: "Invalid preferred shape selection.",
        },
        { status: 400 },
      );
    }

    preferredShapes = [
      ...new Set(payload.preferredShapes as MouldShape[]),
    ];
  }

  if (
    !firstName ||
    !lastName ||
    !country ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return Response.json(
      {
        ok: false,
        error: "Player details are incomplete.",
      },
      { status: 400 },
    );
  }

  if (
    !payload.responses ||
    typeof payload.responses !== "object" ||
    Array.isArray(payload.responses)
  ) {
    return Response.json(
      {
        ok: false,
        error: "DNA responses are missing.",
      },
      { status: 400 },
    );
  }

  const submittedResponses =
    payload.responses as Record<string, unknown>;

  const expectedQuestionIds =
    QUESTIONNAIRE_V1_0.map((question) => question.id);

  if (
    Object.keys(submittedResponses).length !==
    expectedQuestionIds.length
  ) {
    return Response.json(
      {
        ok: false,
        error: "All 48 DNA questions must be answered.",
      },
      { status: 400 },
    );
  }

  const dnaResponses: DnaResponse[] = [];

  for (const questionId of expectedQuestionIds) {
    const value = submittedResponses[questionId];

    if (
      typeof value !== "number" ||
      !VALID_RESPONSE_VALUES.has(value as ResponseValue)
    ) {
      return Response.json(
        {
          ok: false,
          error: `Invalid response for ${questionId}.`,
        },
        { status: 400 },
      );
    }

    dnaResponses.push({
      questionId,
      value: value as ResponseValue,
    });
  }

  const url = new URL(request.url);
  const shopifyCustomerId =
    url.searchParams.get("logged_in_customer_id") || null;

  try {
    const result = await prisma.$transaction(
      async (tx) => {
        let player;

        if (shopifyCustomerId) {
          player = await tx.player.upsert({
            where: {
              shopifyCustomerId,
            },
            update: {
              firstName,
              lastName,
              email,
              country,
            },
            create: {
              shopifyCustomerId,
              firstName,
              lastName,
              email,
              country,
            },
          });
        } else {
          const existingPlayer =
            await tx.player.findFirst({
              where: {
                email,
              },
              orderBy: {
                createdAt: "asc",
              },
            });

          player = existingPlayer
            ? await tx.player.update({
                where: {
                  id: existingPlayer.id,
                },
                data: {
                  firstName,
                  lastName,
                  country,
                },
              })
            : await tx.player.create({
                data: {
                  firstName,
                  lastName,
                  email,
                  country,
                },
              });
        }

        const dnaTest = await tx.dNATest.create({
          data: {
            playerId: player.id,
            questionnaireVersion:
              ENGINE_VERSIONS.questionnaire,
            status: "IN_PROGRESS",
            preferredShapes,
          },
        });

        await tx.dNAResponse.createMany({
          data: dnaResponses.map((response) => ({
            dnaTestId: dnaTest.id,
            questionId: response.questionId,
            responseValue: response.value,
          })),
        });

        const engineRun = await executeDnaEngineRun({
          dnaTestId: dnaTest.id,
          responses: dnaResponses,
          transaction: tx,
        });

        await tx.dNATest.update({
          where: {
            id: dnaTest.id,
          },
          data: {
            status: "COMPLETED",
            submittedAt: new Date(),
          },
        });

        return {
          dnaTestId: dnaTest.id,
          engineRunId: engineRun.id,
          playerDNA: engineRun.playerDNA,
          recommendations: engineRun.recommendations,
          retailMatch: engineRun.retailMatch,
        };
      },
      {
        maxWait: 10000,
        timeout: 30000,
      },
    );

    return Response.json({
      ok: true,
      ...result,
    });
  } catch (error) {
    console.error(
      "[FLO DNA] Submission failed:",
      error,
    );

    return Response.json(
      {
        ok: false,
        error:
          "We could not complete your FLO DNA analysis. Please try again.",
      },
      { status: 500 },
    );
  }
}
