import type { ActionFunctionArgs } from "react-router";

import prisma from "../db.server";
import { authenticate } from "../shopify.server";

type OptimisationContextPayload = {
  dnaTestId?: unknown;
  mode?: unknown;
};

type OptimisationMode = "dna" | "scratch";

export async function action({
  request,
}: ActionFunctionArgs) {
  await authenticate.public.appProxy(request);

  let payload: OptimisationContextPayload;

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
        error: "Invalid optimisation request.",
      },
      { status: 400 },
    );
  }

  const dnaTestId =
    typeof payload.dnaTestId === "string"
      ? payload.dnaTestId.trim()
      : "";

  const mode: OptimisationMode | null =
    payload.mode === "dna" ||
    payload.mode === "scratch"
      ? payload.mode
      : null;

  if (!dnaTestId || !mode) {
    return Response.json(
      {
        ok: false,
        error: "Optimisation context is incomplete.",
      },
      { status: 400 },
    );
  }

  const url = new URL(request.url);
  const loggedInCustomerId =
    url.searchParams.get("logged_in_customer_id") ||
    null;

  try {
    const dnaTest = await prisma.dNATest.findUnique({
      where: {
        id: dnaTestId,
      },
      select: {
        id: true,
        status: true,
        player: {
          select: {
            shopifyCustomerId: true,
          },
        },
        engineRuns: {
          where: {
            runType: "ORIGINAL",
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
          select: {
            id: true,
            engineVersion: true,
            recommendations: {
              where: {
                recommendationType: "BEST_MATCH",
              },
              take: 1,
              select: {
                id: true,
                mould: true,
                surface: true,
                foam: true,
                internalTechnology: true,
                texture: true,
                holes: true,
                weight: true,
                balance: true,
                handle: true,
                finalScore: true,
              },
            },
          },
        },
      },
    });

    if (!dnaTest) {
      return Response.json(
        {
          ok: false,
          error: "DNA test not found.",
        },
        { status: 404 },
      );
    }

    const testCustomerId =
      dnaTest.player.shopifyCustomerId;

    if (
      testCustomerId &&
      testCustomerId !== loggedInCustomerId
    ) {
      return Response.json(
        {
          ok: false,
          error:
            "This DNA result does not belong to the current customer.",
        },
        { status: 403 },
      );
    }

    const originalRun = dnaTest.engineRuns[0] ?? null;
    const bestMatch =
      originalRun?.recommendations[0] ?? null;

    if (mode === "dna" && !bestMatch) {
      return Response.json(
        {
          ok: false,
          error:
            "No BEST_MATCH recommendation is available for this DNA test.",
        },
        { status: 409 },
      );
    }

    return Response.json({
      ok: true,
      dnaTestId: dnaTest.id,
      mode,
      engineVersion:
        originalRun?.engineVersion ?? null,
      sourceRecommendationId:
        mode === "dna"
          ? bestMatch?.id ?? null
          : null,
      startingBuild:
        mode === "dna" && bestMatch
          ? {
              mould: bestMatch.mould,
              surface: bestMatch.surface,
              foam: bestMatch.foam,
              internalTechnology:
                bestMatch.internalTechnology,
              texture: bestMatch.texture,
              holes: bestMatch.holes,
              weight: bestMatch.weight,
              balance: bestMatch.balance,
              handle: bestMatch.handle,
              matchScore: bestMatch.finalScore,
            }
          : null,
    });
  } catch (error) {
    console.error(
      "[FLO Optimisation] Context load failed:",
      error,
    );

    return Response.json(
      {
        ok: false,
        error:
          "We could not load your FLO Optimisation context. Please try again.",
      },
      { status: 500 },
    );
  }
}
