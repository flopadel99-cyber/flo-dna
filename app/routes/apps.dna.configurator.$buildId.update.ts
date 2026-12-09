import type { ActionFunctionArgs } from "react-router";

import prisma from "../db.server";
import { authenticate } from "../shopify.server";

const CONFIGURATOR_VERSION = "1.0.0";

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

  const formData = await request.formData();

  const surface = String(
    formData.get("surface") ?? "",
  ).trim();

  const foam = String(
    formData.get("foam") ?? "",
  ).trim();

  const internalTechnology = String(
    formData.get("internalTechnology") ?? "",
  ).trim();

  const texture = String(
    formData.get("texture") ?? "",
  ).trim();

  const holesRaw = String(
    formData.get("holes") ?? "",
  ).trim();

  const weight = String(
    formData.get("weight") ?? "",
  ).trim();

  const handle = String(
    formData.get("handle") ?? "",
  ).trim();

  const finish = String(
    formData.get("finish") ?? "",
  ).trim();

  const requestedOptions = [
    {
      category: "SURFACE",
      name: surface,
    },
    {
      category: "FOAM",
      name: foam,
    },
    {
      category: "INTERNAL",
      name: internalTechnology,
    },
    {
      category: "TEXTURE",
      name: texture,
    },
    {
      category: "HOLES",
      name: holesRaw,
    },
    {
      category: "WEIGHT",
      name: weight,
    },
    {
      category: "HANDLE",
      name: handle,
    },
    {
      category: "FINISH",
      name: finish,
    },
  ].filter((item) => item.name);

  const validOptions =
    requestedOptions.length > 0
      ? await prisma.configuratorOption.findMany({
          where: {
            active: true,
            OR: requestedOptions.map(
              ({ category, name }) => ({
                category,
                name,
              }),
            ),
          },
          select: {
            category: true,
            name: true,
          },
        })
      : [];

  for (const requested of requestedOptions) {
    const valid = validOptions.some(
      (option) =>
        option.category ===
          requested.category &&
        option.name === requested.name,
    );

    if (!valid) {
      return Response.json(
        {
          ok: false,
          error: `Invalid ${requested.category.toLowerCase()} option.`,
        },
        {
          status: 400,
        },
      );
    }
  }

  let holes = build.holes;

  if (holesRaw) {
    const parsed = Number(holesRaw);

    if (!Number.isInteger(parsed)) {
      return Response.json(
        {
          ok: false,
          error: "Invalid holes option.",
        },
        {
          status: 400,
        },
      );
    }

    holes = parsed;
  }

  const nextConfiguration = {
    mould: build.mould,
    surface: surface || build.surface,
    foam: foam || build.foam,
    internalTechnology:
      internalTechnology ||
      build.internalTechnology,
    texture: texture || build.texture,
    holes,
    weight: weight || build.weight,
    balance: build.balance,
    handle: handle || build.handle,
    finish: finish || build.finish,
  };

  const updated =
    await prisma.configuratorBuild.update({
      where: {
        id: buildId,
      },
      data: {
        surface: nextConfiguration.surface,
        foam: nextConfiguration.foam,
        internalTechnology:
          nextConfiguration.internalTechnology,
        texture: nextConfiguration.texture,
        holes: nextConfiguration.holes,
        weight: nextConfiguration.weight,
        handle: nextConfiguration.handle,
        finish: nextConfiguration.finish,

        selectedOptions: {
          surface: nextConfiguration.surface,
          foam: nextConfiguration.foam,
          internalTechnology:
            nextConfiguration.internalTechnology,
          texture: nextConfiguration.texture,
          holes: nextConfiguration.holes,
          weight: nextConfiguration.weight,
          handle: nextConfiguration.handle,
          finish: nextConfiguration.finish,
        },

        configurationSnapshot: {
          configuratorVersion:
            CONFIGURATOR_VERSION,
          ...nextConfiguration,
        },
      },
      select: {
        id: true,
        buildCode: true,
        surface: true,
        foam: true,
        internalTechnology: true,
        texture: true,
        holes: true,
        weight: true,
        handle: true,
        finish: true,
        updatedAt: true,
      },
    });

  return Response.json({
    ok: true,
    build: updated,
  });
}
