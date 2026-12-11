import type { ActionFunctionArgs } from "react-router";

import prisma from "../db.server";
import { authenticate } from "../shopify.server";

export async function action({
  request,
  params,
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

  const buildId = params.buildId;

  if (!buildId) {
    return Response.json(
      {
        ok: false,
        error: "Build not found.",
      },
      {
        status: 404,
      },
    );
  }

  const build =
    await prisma.configuratorBuild.findUnique({
      where: {
        id: buildId,
      },
    });

  if (!build) {
    return Response.json(
      {
        ok: false,
        error: "Build not found.",
      },
      {
        status: 404,
      },
    );
  }

  const url = new URL(request.url);

  const loggedInCustomerId =
    url.searchParams.get(
      "logged_in_customer_id",
    );

  if (
    build.shopifyCustomerId &&
    loggedInCustomerId &&
    build.shopifyCustomerId !==
      loggedInCustomerId
  ) {
    return Response.json(
      {
        ok: false,
        error: "Build not found.",
      },
      {
        status: 404,
      },
    );
  }

  const required = [
    ["surface", build.surface],
    ["foam", build.foam],
    [
      "internal technology",
      build.internalTechnology,
    ],
    ["texture", build.texture],
    ["holes", build.holes],
    ["weight", build.weight],
  ] as const;

  const missing = required
    .filter(([, value]) => value == null || value === "")
    .map(([label]) => label);

  if (missing.length > 0) {
    return Response.json(
      {
        ok: false,
        error: `Build is incomplete: ${missing.join(", ")}.`,
      },
      {
        status: 400,
      },
    );
  }

  const variantId =
    process.env.FLO_DNA_VARIANT_ID;

  if (!variantId) {
    return Response.json(
      {
        ok: false,
        error:
          "FLO DNA Shopify variant is not configured.",
      },
      {
        status: 500,
      },
    );
  }

  const updated =
    await prisma.configuratorBuild.update({
      where: {
        id: buildId,
      },
      data: {
        status: "READY_TO_ORDER",
      },
      select: {
        id: true,
        buildCode: true,
        status: true,
        updatedAt: true,
      },
    });

  return Response.json({
    ok: true,
    build: updated,
    cart: {
      variantId,
      quantity: 1,
      properties: {
        _flo_build_id: updated.id,
        _flo_build_code: updated.buildCode,
      },
    },
  });
}
