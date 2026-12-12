import { randomUUID } from "node:crypto";

import type { ActionFunctionArgs } from "react-router";

import prisma from "../db.server";
import { Prisma } from "@prisma/client";

import { authenticate } from "../shopify.server";

type CreateConfiguratorBuildPayload = {
  dnaTestId?: unknown;
  recommendationId?: unknown;
};

function createBuildCode() {
  return `FLO-${randomUUID()
    .replace(/-/g, "")
    .slice(0, 8)
    .toUpperCase()}`;
}

async function createWithUniqueCode(
  data: Omit<
    Prisma.ConfiguratorBuildUncheckedCreateInput,
    "buildCode"
  >,
) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await prisma.configuratorBuild.create({
        data: {
          ...data,
          buildCode: createBuildCode(),
        },
      });
    } catch (error) {
      if (attempt === 2) {
        throw error;
      }
    }
  }

  throw new Error(
    "Configurator build was not created.",
  );
}

export async function action({
  request,
}: ActionFunctionArgs) {
  await authenticate.public.appProxy(request);

  if (request.method !== "POST") {
    return Response.json(
      {
        ok: false,
        error: "Method not allowed.",
      },
      {
        status: 405,
      },
    );
  }

  let payload: CreateConfiguratorBuildPayload = {};

  try {
    const contentType =
      request.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      payload = await request.json();
    } else if (
      contentType.includes(
        "application/x-www-form-urlencoded",
      ) ||
      contentType.includes("multipart/form-data")
    ) {
      const formData = await request.formData();

      payload = {
        dnaTestId: formData.get("dnaTestId"),
        recommendationId:
          formData.get("recommendationId"),
      };
    }
  } catch {
    return Response.json(
      {
        ok: false,
        error: "Invalid configurator request.",
      },
      {
        status: 400,
      },
    );
  }

  const dnaTestId =
    typeof payload.dnaTestId === "string"
      ? payload.dnaTestId.trim()
      : "";

  const recommendationId =
    typeof payload.recommendationId === "string"
      ? payload.recommendationId.trim()
      : "";

  const hasDnaTest = Boolean(dnaTestId);
  const hasRecommendation = Boolean(recommendationId);

  if (hasDnaTest !== hasRecommendation) {
    return Response.json(
      {
        ok: false,
        error:
          "DNA test and recommendation must be supplied together.",
      },
      {
        status: 400,
      },
    );
  }

  try {
    /*
     * PATH 01
     * DNA-guided configurator build
     */
    if (hasDnaTest && hasRecommendation) {
      const recommendation =
        await prisma.recommendation.findUnique({
          where: {
            id: recommendationId,
          },
          include: {
            engineRun: {
              include: {
                dnaTest: {
                  include: {
                    player: true,
                  },
                },
              },
            },
          },
        });

      if (!recommendation) {
        return Response.json(
          {
            ok: false,
            error: "Recommendation not found.",
          },
          {
            status: 404,
          },
        );
      }

      const dnaTest =
        recommendation.engineRun.dnaTest;

      if (dnaTest.id !== dnaTestId) {
        return Response.json(
          {
            ok: false,
            error:
              "Recommendation does not belong to this DNA test.",
          },
          {
            status: 400,
          },
        );
      }

      const recommendationSnapshot = {
        recommendationId: recommendation.id,
        recommendationType:
          recommendation.recommendationType,
        mould: recommendation.mould,
        surface: recommendation.surface,
        foam: recommendation.foam,
        internalTechnology:
          recommendation.internalTechnology,
        texture: recommendation.texture,
        holes: recommendation.holes,
        weight: recommendation.weight,
        balance: recommendation.balance,
        handle: recommendation.handle,
        equipmentMatchScore:
          recommendation.equipmentMatchScore,
        finalScore: recommendation.finalScore,
        reasoning: recommendation.reasoning,
        scoreBreakdown:
          recommendation.scoreBreakdown,
        engineRunId: recommendation.engineRunId,
        engineVersion:
          recommendation.engineRun.engineVersion,
        mouldDnaVersion:
          recommendation.engineRun.mouldDnaVersion,
      };

      const initialConfiguration = {
        mould: recommendation.mould,
        surface: recommendation.surface,
        foam: recommendation.foam,
        internalTechnology:
          recommendation.internalTechnology,
        texture: recommendation.texture,
        holes: recommendation.holes,
        weight: recommendation.weight,
        balance: recommendation.balance,
        handle: recommendation.handle,
        finish: null,
      };

      const build = await createWithUniqueCode({
        playerId: dnaTest.playerId,
        dnaTestId: dnaTest.id,
        sourceRecommendationId:
          recommendation.id,
        recommendationType:
          recommendation.recommendationType,
        status: "DRAFT",
        configuratorVersion: "1.0.0",
        mould: recommendation.mould,
        surface: recommendation.surface,
        foam: recommendation.foam,
        internalTechnology:
          recommendation.internalTechnology,
        texture: recommendation.texture,
        holes: recommendation.holes,
        weight: recommendation.weight,
        balance: recommendation.balance,
        handle: recommendation.handle,
        finish: null,
        shopifyCustomerId:
          dnaTest.player.shopifyCustomerId,
        recommendationSnapshot,
        configurationSnapshot:
          initialConfiguration,
        selectedOptions: initialConfiguration,
      });

      return Response.json({
        ok: true,
        mode: "DNA",
        build: {
          id: build.id,
          buildCode: build.buildCode,
          status: build.status,
          recommendationType:
            build.recommendationType,
          mould: build.mould,
          surface: build.surface,
          foam: build.foam,
          internalTechnology:
            build.internalTechnology,
          texture: build.texture,
          holes: build.holes,
          weight: build.weight,
          balance: build.balance,
          handle: build.handle,
          finish: build.finish,
        },
      });
    }

    /*
     * PATH 02
     * Standalone configurator build
     */
    const url = new URL(request.url);

    const loggedInCustomerId =
      url.searchParams.get(
        "logged_in_customer_id",
      ) || null;

    const initialConfiguration = {
      mould: null,
      surface: null,
      foam: null,
      internalTechnology: null,
      texture: null,
      holes: null,
      weight: null,
      balance: null,
      handle: null,
      finish: null,
    };

    const build = await createWithUniqueCode({
      playerId: null,
      dnaTestId: null,
      sourceRecommendationId: null,
      recommendationType: null,
      status: "DRAFT",
      configuratorVersion: "1.0.0",
      mould: null,
      surface: null,
      foam: null,
      internalTechnology: null,
      texture: null,
      holes: null,
      weight: null,
      balance: null,
      handle: null,
      finish: null,
      shopifyCustomerId:
        loggedInCustomerId,
      recommendationSnapshot: Prisma.JsonNull,
      configurationSnapshot:
        initialConfiguration,
      selectedOptions: initialConfiguration,
    });

    return Response.json({
      ok: true,
      mode: "STANDALONE",
      build: {
        id: build.id,
        buildCode: build.buildCode,
        status: build.status,
        recommendationType:
          build.recommendationType,
        mould: build.mould,
        surface: build.surface,
        foam: build.foam,
        internalTechnology:
          build.internalTechnology,
        texture: build.texture,
        holes: build.holes,
        weight: build.weight,
        balance: build.balance,
        handle: build.handle,
        finish: build.finish,
      },
    });
  } catch (error) {
    console.error(
      "[FLO Configurator] Build creation failed:",
      error,
    );

    return Response.json(
      {
        ok: false,
        error:
          "We could not start your FLO racket build. Please try again.",
      },
      {
        status: 500,
      },
    );
  }
}
