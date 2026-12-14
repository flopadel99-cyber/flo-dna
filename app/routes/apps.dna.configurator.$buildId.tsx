import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

import type { LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";

import FloRacketStage from "../components/configurator/FloRacketStage";
import prisma from "../db.server";
import { authenticate } from "../shopify.server";

type SignaturePoint = {
  x: number;
  y: number;
};

type SignatureStroke = SignaturePoint[];

function readSignatureStrokes(
  value: unknown,
): SignatureStroke[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter(Array.isArray)
    .map((stroke) =>
      stroke
        .filter(
          (point) =>
            point &&
            typeof point === "object" &&
            typeof (point as SignaturePoint).x ===
              "number" &&
            typeof (point as SignaturePoint).y ===
              "number",
        )
        .map((point) => ({
          x: (point as SignaturePoint).x,
          y: (point as SignaturePoint).y,
        })),
    )
    .filter((stroke) => stroke.length > 0);
}


export async function loader({
  request,
  params,
}: LoaderFunctionArgs) {
  await authenticate.public.appProxy(request);

  const buildId = params.buildId;

  if (!buildId) {
    throw new Response("Build not found.", {
      status: 404,
    });
  }

  const build =
    await prisma.configuratorBuild.findUnique({
      where: {
        id: buildId,
      },
      include: {
        sourceRecommendation: true,
      },
    });

  if (!build) {
    throw new Response("Build not found.", {
      status: 404,
    });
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
    throw new Response("Build not found.", {
      status: 404,
    });
  }

  const mouldRecord = build.mould
    ? await prisma.mould.findFirst({
        where: {
          name: {
            equals: build.mould,
            mode: "insensitive",
          },
          active: true,
        },
        select: {
          id: true,
          name: true,
          supportsExtendedHandle: true,
        },
      })
    : null;

  const options =
    await prisma.configuratorOption.findMany({
      where: {
        active: true,
      },
      orderBy: [
        {
          category: "asc",
        },
        {
          displayOrder: "asc",
        },
      ],
    });

  return {
    appUrl: process.env.SHOPIFY_APP_URL ?? "",
    build: {
      id: build.id,
      buildCode: build.buildCode,
      recommendationType:
        build.recommendationType,
      status: build.status,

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
      designData: build.designData,
    },

    dnaRecommendation: build.sourceRecommendation
      ? {
          mould: build.sourceRecommendation.mould,
          surface: build.sourceRecommendation.surface,
          foam: build.sourceRecommendation.foam,
          internalTechnology:
            build.sourceRecommendation.internalTechnology,
          texture: build.sourceRecommendation.texture,
          holes: build.sourceRecommendation.holes,
          weight: build.sourceRecommendation.weight,
          balance: build.sourceRecommendation.balance,
          handle: build.sourceRecommendation.handle,
          reasoning: build.sourceRecommendation.reasoning,
          equipmentMatchScore:
            build.sourceRecommendation.equipmentMatchScore,
        }
      : null,

    mouldCapabilities: {
      supportsExtendedHandle:
        mouldRecord?.supportsExtendedHandle ?? false,
    },

    options: options.map((option) => ({
      id: option.id,
      code: option.code,
      category: option.category,
      name: option.name,
      description: option.description,
      assetKey: option.assetKey,
      visualData: option.visualData,
      compatibilityRules:
        option.compatibilityRules,
      productionData:
        option.productionData,
    })),
  };
}

export default function FloConfigurator() {
  const {
    appUrl,
    build,
    options,
    dnaRecommendation,
    mouldCapabilities,
  } = useLoaderData<typeof loader>();

  const [surface, setSurface] = useState(
    build.surface,
  );

  const [foam, setFoam] = useState(
    build.foam,
  );

  const [weight, setWeight] = useState(
    build.weight,
  );

  const [finish, setFinish] = useState(
    build.finish,
  );

  const [
    internalTechnology,
    setInternalTechnology,
  ] = useState(build.internalTechnology);

  const [texture, setTexture] = useState(
    build.texture,
  );

  const [holes, setHoles] = useState(
    build.holes?.toString() ?? null,
  );

  const [handle, setHandle] = useState(
    build.handle,
  );

  const initialDesignData =
    build.designData &&
    typeof build.designData === "object" &&
    !Array.isArray(build.designData)
      ? (build.designData as Record<string, unknown>)
      : {};

  const [designData, setDesignData] =
    useState<Record<string, unknown>>(
      initialDesignData,
    );

  const designDataRef =
    useRef<Record<string, unknown>>(
      initialDesignData,
    );

  const initialSignature =
    initialDesignData.signature &&
    typeof initialDesignData.signature ===
      "object" &&
    !Array.isArray(initialDesignData.signature)
      ? (initialDesignData.signature as Record<
          string,
          unknown
        >)
      : {};

  const [signatureStrokes, setSignatureStrokes] =
    useState<SignatureStroke[]>(
      readSignatureStrokes(
        initialSignature.data,
      ),
    );

  const signatureCanvasRef =
    useRef<HTMLCanvasElement | null>(null);

  const signatureDrawingRef =
    useRef(false);

  const currentSignatureStrokeRef =
    useRef<SignaturePoint[]>([]);

  const designColors =
    designData.colors &&
    typeof designData.colors === "object" &&
    !Array.isArray(designData.colors)
      ? (designData.colors as Record<
          string,
          unknown
        >)
      : {};

  const pantonePalette = [
    {
      label: "Black",
      code: "PANTONE Black C",
      preview: "#2D2926",
    },
    {
      label: "Charcoal",
      code: "PANTONE Cool Gray 11 C",
      preview: "#53565A",
    },
    {
      label: "Gray",
      code: "PANTONE Cool Gray 7 C",
      preview: "#97999B",
    },
    {
      label: "Light Gray",
      code: "PANTONE Cool Gray 1 C",
      preview: "#D9D9D6",
    },
    {
      label: "Red",
      code: "PANTONE 186 C",
      preview: "#C8102E",
    },
    {
      label: "Orange",
      code: "PANTONE Orange 021 C",
      preview: "#FE5000",
    },
    {
      label: "Yellow",
      code: "PANTONE 123 C",
      preview: "#FFC72C",
    },
    {
      label: "Lime",
      code: "PANTONE 375 C",
      preview: "#97D700",
    },
    {
      label: "Green",
      code: "PANTONE 354 C",
      preview: "#00B140",
    },
    {
      label: "Teal",
      code: "PANTONE 320 C",
      preview: "#009CA6",
    },
    {
      label: "Cyan",
      code: "PANTONE Process Blue C",
      preview: "#0085CA",
    },
    {
      label: "Blue",
      code: "PANTONE 300 C",
      preview: "#005EB8",
    },
    {
      label: "Royal Blue",
      code: "PANTONE 286 C",
      preview: "#0033A0",
    },
    {
      label: "Purple",
      code: "PANTONE 2685 C",
      preview: "#330072",
    },
    {
      label: "Pink",
      code: "PANTONE 219 C",
      preview: "#DA1884",
    },
  ];

  const pantoneHex = (code: string) =>
    pantonePalette.find(
      (color) => color.code === code,
    )?.preview ?? "#2D2926";

  const resolvePantone = (
    value: unknown,
    fallback: string,
  ) =>
    typeof value === "string" &&
    pantonePalette.some(
      (color) => color.code === value,
    )
      ? value
      : fallback;

  const facePantone = resolvePantone(
    designColors.face,
    "PANTONE Black C",
  );

  const neckPantone = resolvePantone(
    designColors.neck,
    "PANTONE Black C",
  );

  const accentsPantone = resolvePantone(
    designColors.accents,
    "PANTONE Orange 021 C",
  );

  const textPantone = resolvePantone(
    designColors.text,
    "PANTONE Cool Gray 1 C",
  );

  const signaturePreviewColor =
    pantoneHex(textPantone);

  const selectedColorPreset =
    typeof designData.colorPreset === "string"
      ? designData.colorPreset
      : null;

  const colorPresets = [
    {
      name: "FLO CORE",
      colors: {
        face: "PANTONE Black C",
        neck: "PANTONE Black C",
        accents: "PANTONE Orange 021 C",
        text: "PANTONE Cool Gray 1 C",
      },
    },
    {
      name: "WHITE HEAT",
      colors: {
        face: "PANTONE Cool Gray 1 C",
        neck: "PANTONE Black C",
        accents: "PANTONE Orange 021 C",
        text: "PANTONE Black C",
      },
    },
    {
      name: "ORANGE CORE",
      colors: {
        face: "PANTONE Orange 021 C",
        neck: "PANTONE Black C",
        accents: "PANTONE Cool Gray 1 C",
        text: "PANTONE Black C",
      },
    },
    {
      name: "STEALTH",
      colors: {
        face: "PANTONE Black C",
        neck: "PANTONE Cool Gray 11 C",
        accents: "PANTONE Cool Gray 7 C",
        text: "PANTONE Cool Gray 1 C",
      },
    },
  ];

  const [currentStage, setCurrentStage] =
    useState(1);

  const [activeFace, setActiveFace] = useState<
    "A" | "B"
  >("A");

  const stages = [
    "YOUR DNA",
    "BUILD",
    "FEEL",
    "LOOK",
    "YOUR FLO",
  ];

  const [saveState, setSaveState] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");

  const [readyState, setReadyState] = useState<
    "idle" | "confirming" | "ready" | "error"
  >(
    build.status === "READY_TO_ORDER"
      ? "ready"
      : "idle",
  );

  const [readyError, setReadyError] = useState<
    string | null
  >(null);

  const [saveError, setSaveError] = useState<
    string | null
  >(null);

  const configurationRef = useRef({
    surface: build.surface,
    foam: build.foam,
    internalTechnology:
      build.internalTechnology,
    texture: build.texture,
    holes:
      build.holes?.toString() ?? null,
    weight: build.weight,
    handle: build.handle,
    finish: build.finish,
  });

  const saveQueueRef = useRef<Promise<void>>(
    Promise.resolve(),
  );

  const saveSequenceRef = useRef(0);

  const optionsFor = (category: string) =>
    options.filter((option) => {
      if (option.category !== category) {
        return false;
      }

      if (
        category === "TEXTURE" &&
        finish === "Sanded" &&
        option.name !== "Smooth"
      ) {
        return false;
      }

      if (
        category === "HANDLE" &&
        option.name === "Extended" &&
        !mouldCapabilities.supportsExtendedHandle
      ) {
        return false;
      }

      return true;
    });

  function updateDesignColor(
    zone: "face" | "neck" | "accents" | "text",
    value: string,
  ) {
    saveDesignPatch({
      colorPreset: null,
      colors: {
        [zone]: value,
      },
    });
  }

  function applyColorPreset(
    name: string,
    colors: {
      face: string;
      neck: string;
      accents: string;
      text: string;
    },
  ) {
    saveDesignPatch({
      colorPreset: name,
      colors,
    });
  }

  useEffect(() => {
    if (currentStage !== 4) {
      return;
    }

    const canvas = signatureCanvasRef.current;

    if (!canvas) {
      return;
    }

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    canvas.width = Math.max(
      1,
      Math.round(rect.width * dpr),
    );

    canvas.height = Math.max(
      1,
      Math.round(rect.height * dpr),
    );

    const context = canvas.getContext("2d");

    if (!context) {
      return;
    }

    context.setTransform(
      dpr,
      0,
      0,
      dpr,
      0,
      0,
    );

    context.clearRect(
      0,
      0,
      rect.width,
      rect.height,
    );

    context.strokeStyle =
      signaturePreviewColor;

    context.lineWidth = 2.4;
    context.lineCap = "round";
    context.lineJoin = "round";

    for (const stroke of signatureStrokes) {
      if (stroke.length === 0) {
        continue;
      }

      context.beginPath();

      stroke.forEach((point, index) => {
        const x = point.x * rect.width;
        const y = point.y * rect.height;

        if (index === 0) {
          context.moveTo(x, y);
        } else {
          context.lineTo(x, y);
        }
      });

      context.stroke();
    }
  }, [
    currentStage,
    signatureStrokes,
    signaturePreviewColor,
  ]);

  function getSignaturePoint(
    event: ReactPointerEvent<HTMLCanvasElement>,
  ): SignaturePoint {
    const rect =
      event.currentTarget.getBoundingClientRect();

    return {
      x: Math.min(
        1,
        Math.max(
          0,
          (event.clientX - rect.left) /
            rect.width,
        ),
      ),
      y: Math.min(
        1,
        Math.max(
          0,
          (event.clientY - rect.top) /
            rect.height,
        ),
      ),
    };
  }

  function beginSignature(
    event: ReactPointerEvent<HTMLCanvasElement>,
  ) {
    event.preventDefault();

    signatureDrawingRef.current = true;

    const point = getSignaturePoint(event);

    currentSignatureStrokeRef.current = [
      point,
    ];

    event.currentTarget.setPointerCapture(
      event.pointerId,
    );
  }

  function continueSignature(
    event: ReactPointerEvent<HTMLCanvasElement>,
  ) {
    if (!signatureDrawingRef.current) {
      return;
    }

    event.preventDefault();

    const canvas = event.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const context = canvas.getContext("2d");
    const stroke =
      currentSignatureStrokeRef.current;
    const previous =
      stroke[stroke.length - 1];
    const next = getSignaturePoint(event);

    if (context && previous) {
      context.strokeStyle =
        signaturePreviewColor;
      context.lineWidth = 2.4;
      context.lineCap = "round";
      context.lineJoin = "round";

      context.beginPath();

      context.moveTo(
        previous.x * rect.width,
        previous.y * rect.height,
      );

      context.lineTo(
        next.x * rect.width,
        next.y * rect.height,
      );

      context.stroke();
    }

    currentSignatureStrokeRef.current = [
      ...stroke,
      next,
    ];
  }

  function finishSignature(
    event?: ReactPointerEvent<HTMLCanvasElement>,
  ) {
    if (!signatureDrawingRef.current) {
      return;
    }

    signatureDrawingRef.current = false;

    const stroke =
      currentSignatureStrokeRef.current;

    currentSignatureStrokeRef.current = [];

    if (stroke.length > 1) {
      setSignatureStrokes((current) => [
        ...current,
        stroke,
      ]);
    }

    if (
      event &&
      event.currentTarget.hasPointerCapture(
        event.pointerId,
      )
    ) {
      event.currentTarget.releasePointerCapture(
        event.pointerId,
      );
    }
  }

  function clearSignature() {
    signatureDrawingRef.current = false;
    currentSignatureStrokeRef.current = [];
    setSignatureStrokes([]);
  }

  function saveSignature() {
    saveDesignPatch({
      signature: {
        enabled:
          signatureStrokes.length > 0,
        data: signatureStrokes,
        placement: "LOWER_RIGHT_FACE",
        colorSource: "TEXT_COLOR",
      },
    });
  }

  function selectOption(
    category: string,
    name: string,
  ) {
    const next = {
      ...configurationRef.current,
    };

    switch (category) {
      case "SURFACE":
        next.surface = name;
        setSurface(name);
        break;

      case "FOAM":
        next.foam = name;
        setFoam(name);
        break;

      case "INTERNAL":
        next.internalTechnology = name;
        setInternalTechnology(name);
        break;

      case "TEXTURE":
        next.texture = name;
        setTexture(name);
        break;

      case "HOLES":
        next.holes = name;
        setHoles(name);
        break;

      case "WEIGHT":
        next.weight = name;
        setWeight(name);
        break;

      case "HANDLE":
        next.handle = name;
        setHandle(name);
        break;

      case "FINISH":
        next.finish = name;
        setFinish(name);

        if (
          name === "Sanded" &&
          next.texture &&
          next.texture !== "Smooth"
        ) {
          next.texture = "Smooth";
          setTexture("Smooth");
        }

        break;

      default:
        return;
    }

    configurationRef.current = next;

    const sequence =
      ++saveSequenceRef.current;

    setSaveState("saving");
    setSaveError(null);

    const saveTask = saveQueueRef.current
      .catch(() => undefined)
      .then(async () => {
        const updateUrl = new URL(
          `/apps/dna/configurator/${build.id}/update`,
          window.location.origin,
        );

        const proxyParams =
          new URLSearchParams(
            window.location.search,
          );

        proxyParams.forEach((value, key) => {
          updateUrl.searchParams.set(
            key,
            value,
          );
        });

        const body = new URLSearchParams();

        if (next.surface) {
          body.set("surface", next.surface);
        }

        if (next.foam) {
          body.set("foam", next.foam);
        }

        if (next.internalTechnology) {
          body.set(
            "internalTechnology",
            next.internalTechnology,
          );
        }

        if (next.texture) {
          body.set("texture", next.texture);
        }

        if (next.holes) {
          body.set("holes", next.holes);
        }

        if (next.weight) {
          body.set("weight", next.weight);
        }

        if (next.handle) {
          body.set("handle", next.handle);
        }

        if (next.finish) {
          body.set("finish", next.finish);
        }

        const response = await fetch(
          updateUrl.toString(),
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/x-www-form-urlencoded",
            },
            credentials: "same-origin",
            body,
          },
        );

        const result = JSON.parse(
          await response.text(),
        ) as {
          ok?: boolean;
          error?: string;
        };

        if (
          !response.ok ||
          result.ok !== true
        ) {
          throw new Error(
            result.error ||
              "Your racket could not be saved.",
          );
        }
      });

    saveQueueRef.current = saveTask.catch(
      () => undefined,
    );

    void saveTask
      .then(() => {
        if (
          sequence ===
          saveSequenceRef.current
        ) {
          setSaveState("saved");
        }
      })
      .catch((error) => {
        if (
          sequence ===
          saveSequenceRef.current
        ) {
          setSaveState("error");

          setSaveError(
            error instanceof Error
              ? error.message
              : "Your racket could not be saved.",
          );
        }
      });
  }

  function saveDesignPatch(
    patch: Record<string, unknown>,
  ) {
    const current = designDataRef.current;

    const currentColors =
      current.colors &&
      typeof current.colors === "object" &&
      !Array.isArray(current.colors)
        ? (current.colors as Record<string, unknown>)
        : {};

    const patchColors =
      patch.colors &&
      typeof patch.colors === "object" &&
      !Array.isArray(patch.colors)
        ? (patch.colors as Record<string, unknown>)
        : {};

    const currentSignature =
      current.signature &&
      typeof current.signature === "object" &&
      !Array.isArray(current.signature)
        ? (current.signature as Record<string, unknown>)
        : {};

    const patchSignature =
      patch.signature &&
      typeof patch.signature === "object" &&
      !Array.isArray(patch.signature)
        ? (patch.signature as Record<string, unknown>)
        : {};

    const nextDesign = {
      ...current,
      ...patch,
      colors: {
        ...currentColors,
        ...patchColors,
      },
      signature: {
        ...currentSignature,
        ...patchSignature,
      },
    };

    designDataRef.current = nextDesign;
    setDesignData(nextDesign);

    const sequence =
      ++saveSequenceRef.current;

    setSaveState("saving");
    setSaveError(null);

    const saveTask = saveQueueRef.current
      .catch(() => undefined)
      .then(async () => {
        const updateUrl = new URL(
          `/apps/dna/configurator/${build.id}/update`,
          window.location.origin,
        );

        const proxyParams =
          new URLSearchParams(
            window.location.search,
          );

        proxyParams.forEach((value, key) => {
          updateUrl.searchParams.set(
            key,
            value,
          );
        });

        const body = new URLSearchParams();

        body.set(
          "designData",
          JSON.stringify(patch),
        );

        const response = await fetch(
          updateUrl.toString(),
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/x-www-form-urlencoded",
            },
            credentials: "same-origin",
            body,
          },
        );

        const result = JSON.parse(
          await response.text(),
        ) as {
          ok?: boolean;
          error?: string;
        };

        if (
          !response.ok ||
          result.ok !== true
        ) {
          throw new Error(
            result.error ||
              "Your design could not be saved.",
          );
        }
      });

    saveQueueRef.current = saveTask.catch(
      () => undefined,
    );

    void saveTask
      .then(() => {
        if (
          sequence ===
          saveSequenceRef.current
        ) {
          setSaveState("saved");
        }
      })
      .catch((error) => {
        if (
          sequence ===
          saveSequenceRef.current
        ) {
          setSaveState("error");
          setSaveError(
            error instanceof Error
              ? error.message
              : "Your design could not be saved.",
          );
        }
      });
  }

  const dnaComparisons = [
    [
      surface,
      dnaRecommendation?.surface ?? null,
    ],
    [
      foam,
      dnaRecommendation?.foam ?? null,
    ],
    [
      internalTechnology,
      dnaRecommendation?.internalTechnology ??
        null,
    ],
    [
      texture,
      dnaRecommendation?.texture ?? null,
    ],
    [
      holes,
      dnaRecommendation?.holes?.toString() ??
        null,
    ],
    [
      weight,
      dnaRecommendation?.weight ?? null,
    ],
    [
      handle,
      dnaRecommendation?.handle ?? null,
    ],
  ];

  const dnaChangeCount = dnaRecommendation
    ? dnaComparisons.filter(
        ([current, recommended]) =>
          (current ?? "") !==
          (recommended ?? ""),
      ).length
    : 0;

  async function confirmBuildReady() {
    if (
      readyState === "confirming" ||
      readyState === "ready"
    ) {
      return;
    }

    setReadyState("confirming");
    setReadyError(null);

    try {
      await saveQueueRef.current;

      const readyUrl = new URL(
        `/apps/dna/configurator/${build.id}/ready`,
        window.location.origin,
      );

      const proxyParams =
        new URLSearchParams(
          window.location.search,
        );

      proxyParams.forEach((value, key) => {
        readyUrl.searchParams.set(
          key,
          value,
        );
      });

      const response = await fetch(
        readyUrl.toString(),
        {
          method: "POST",
          credentials: "same-origin",
        },
      );

      const result = JSON.parse(
        await response.text(),
      ) as {
        ok?: boolean;
        error?: string;
        build?: {
          status?: string;
        };
        cart?: {
          variantId?: string;
          quantity?: number;
          properties?: Record<
            string,
            string
          >;
        };
      };

      if (
        !response.ok ||
        result.ok !== true ||
        result.build?.status !==
          "READY_TO_ORDER"
      ) {
        throw new Error(
          result.error ||
            "Your FLO could not be confirmed.",
        );
      }

      if (
        !result.cart?.variantId ||
        !result.cart.properties
      ) {
        throw new Error(
          "Your FLO is ready, but the Shopify cart could not be prepared.",
        );
      }

      const shopifyRoot =
        (
          window as typeof window & {
            Shopify?: {
              routes?: {
                root?: string;
              };
            };
          }
        ).Shopify?.routes?.root ?? "/";

      const cartResponse = await fetch(
        `${shopifyRoot}cart/add.js`,
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          credentials: "same-origin",
          body: JSON.stringify({
            items: [
              {
                id: Number(
                  result.cart.variantId,
                ),
                quantity:
                  result.cart.quantity ?? 1,
                properties:
                  result.cart.properties,
              },
            ],
          }),
        },
      );

      if (!cartResponse.ok) {
        const cartError =
          await cartResponse
            .json()
            .catch(() => null);

        throw new Error(
          cartError?.description ||
            cartError?.message ||
            "Your FLO is ready, but it could not be added to cart.",
        );
      }

      setReadyState("ready");

      window.location.assign(
        `${shopifyRoot}cart`,
      );
    } catch (error) {
      setReadyState("error");

      setReadyError(
        error instanceof Error
          ? error.message
          : "Your FLO could not be confirmed.",
      );
    }
  }

  const recommendationLabel =
    build.recommendationType === "MORE_CONTROL"
      ? "MORE CONTROL"
      : build.recommendationType ===
          "MORE_ATTACK"
        ? "MORE ATTACK"
        : "BEST MATCH";

  const specs = [
    ["Mould", build.mould],
    ["Surface", surface],
    ["Foam", foam],
    [
      "Internal",
      internalTechnology,
    ],
    ["Texture", texture],
    ["Holes", holes],
    ["Weight", weight],
    ["Finish", finish],
    ["Handle", handle],
  ];

  return (
    <main className="flo-configurator">
      <div className="flo-configurator__topbar">
        <div>
          <p className="flo-configurator__brand">
            FLO
          </p>
          <p className="flo-configurator__code">
            {build.buildCode}
          </p>
        </div>

        <p className="flo-configurator__dna-label">
          YOUR DNA BUILD
        </p>
      </div>

      <div className="flo-configurator__layout">
        <section className="flo-configurator__stage">
          <Suspense
            fallback={
              <div className="flo-configurator__3d-loading">
                <span>LOADING YOUR FLO</span>
              </div>
            }
          >
            <FloRacketStage
              surface={surface}
              finish={finish}
              texture={texture}
              modelUrl={`${appUrl}/models/v400.glb`}
            />
          </Suspense>

          <div className="flo-configurator__stage-label">
            <p>
              {String(currentStage).padStart(2, "0")} /{" "}
              {stages[currentStage - 1]}
            </p>
            <span>
              DRAG TO ROTATE · FULL RACKET VIEW
            </span>
          </div>
        </section>

        <aside className="flo-configurator__panel">
          <nav
            className="flo-configurator__stages"
            aria-label="Configurator stages"
          >
            {stages.map((stage, index) => {
              const stageNumber = index + 1;
              const active =
                stageNumber === currentStage;
              const complete =
                stageNumber < currentStage;

              return (
                <button
                  key={stage}
                  type="button"
                  className={[
                    "flo-configurator__stage-nav",
                    active
                      ? "flo-configurator__stage-nav--active"
                      : "",
                    complete
                      ? "flo-configurator__stage-nav--complete"
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() =>
                    setCurrentStage(stageNumber)
                  }
                >
                  <span>
                    {String(stageNumber).padStart(
                      2,
                      "0",
                    )}
                  </span>
                  <strong>{stage}</strong>
                </button>
              );
            })}
          </nav>

          {currentStage === 1 && (
            <section className="flo-configurator__stage-content">
              <p className="flo-configurator__eyebrow">
                {recommendationLabel}
              </p>

              <h2>YOUR DNA.</h2>

              <p className="flo-configurator__intro">
                This is the racket specification selected
                from your completed FLO DNA test. It is
                your starting point before any personal
                adjustments are made.
              </p>

              <div className="flo-configurator__dna-hero">
                <div>
                  <span>PLAYER MATCH</span>
                  <strong>
                    {dnaRecommendation
                      ? `${Math.round(
                          dnaRecommendation
                            .equipmentMatchScore,
                        )}%`
                      : "—"}
                  </strong>
                </div>

                <div>
                  <span>RECOMMENDATION</span>
                  <strong>
                    {recommendationLabel}
                  </strong>
                </div>

                <div>
                  <span>MOULD</span>
                  <strong>
                    {build.mould ||
                      dnaRecommendation?.mould ||
                      "PENDING MOULD MATCH"}
                  </strong>
                </div>
              </div>

              <div className="flo-configurator__dna-foundation">
                {[
                  [
                    "Surface",
                    dnaRecommendation?.surface,
                  ],
                  ["Foam", dnaRecommendation?.foam],
                  [
                    "Internal",
                    dnaRecommendation
                      ?.internalTechnology,
                  ],
                  [
                    "Texture",
                    dnaRecommendation?.texture,
                  ],
                  [
                    "Holes",
                    dnaRecommendation?.holes
                      ?.toString(),
                  ],
                  [
                    "Weight",
                    dnaRecommendation?.weight,
                  ],
                  [
                    "Handle",
                    dnaRecommendation?.handle,
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flo-configurator__foundation-spec"
                  >
                    <span>{label}</span>
                    <strong>{value || "—"}</strong>
                  </div>
                ))}
              </div>

              {dnaRecommendation?.reasoning && (
                <div className="flo-configurator__reasoning">
                  <span>WHY FLO CHOSE THIS</span>
                  <p>
                    {dnaRecommendation.reasoning}
                  </p>
                </div>
              )}
            </section>
          )}

          {currentStage === 2 && (
            <section className="flo-configurator__stage-content">
              <p className="flo-configurator__eyebrow">
                BUILD
              </p>

              <h2>BUILD.</h2>

              <p className="flo-configurator__intro">
                Your DNA specification is already
                selected. Change only what you want.
                Every adjustment updates your FLO
                instantly and is tracked against the
                original recommendation.
              </p>

          <div
            className={
              dnaChangeCount > 0
                ? "flo-configurator__dna-status flo-configurator__dna-status--changed"
                : "flo-configurator__dna-status"
            }
          >
            <span>DNA</span>
            <strong>
              {dnaChangeCount === 0
                ? "DNA BUILD UNCHANGED"
                : dnaChangeCount === 1
                  ? "1 CHANGE FROM YOUR DNA"
                  : `${dnaChangeCount} CHANGES FROM YOUR DNA`}
            </strong>
          </div>

          <div className="flo-configurator__controls">
            {[
              {
                label: "Surface",
                category: "SURFACE",
                value: surface,
              },
              {
                label: "Foam",
                category: "FOAM",
                value: foam,
              },
              {
                label: "Internal Technology",
                category: "INTERNAL",
                value: internalTechnology,
              },
              {
                label: "Texture",
                category: "TEXTURE",
                value: texture,
              },
              {
                label: "Hole Pattern",
                category: "HOLES",
                value: holes,
              },
              {
                label: "Weight",
                category: "WEIGHT",
                value: weight,
              },
              {
                label: "Handle",
                category: "HANDLE",
                value: handle,
              },
              {
                label: "Finish",
                category: "FINISH",
                value: finish,
              },
            ].map(
              ({
                label,
                category,
                value,
              }) => (
                <div
                  className="flo-configurator__control"
                  key={category}
                >
                  <div className="flo-configurator__control-head">
                    <span>{label}</span>
                    <strong>
                      {value || "SELECT"}
                    </strong>
                  </div>

                  <div className="flo-configurator__choices">
                    {optionsFor(category).map(
                      (option) => {
                        const selected =
                          option.name === value;

                        return (
                          <button
                            key={option.id}
                            type="button"
                            className={
                              selected
                                ? "flo-configurator__choice flo-configurator__choice--selected"
                                : "flo-configurator__choice"
                            }
                            aria-pressed={selected}
                            onClick={() =>
                              selectOption(
                                category,
                                option.name,
                              )
                            }
                          >
                            {option.name}
                          </button>
                        );
                      },
                    )}
                  </div>
                </div>
              ),
            )}
          </div>

              <div className="flo-configurator__specs">
                {specs.map(([label, value]) => (
                  <div
                    className="flo-configurator__spec"
                    key={label}
                  >
                    <span>{label}</span>
                    <strong>{value || "—"}</strong>
                  </div>
                ))}
              </div>
            </section>
          )}

          {currentStage === 3 && (
            <section className="flo-configurator__stage-content">
              <p className="flo-configurator__eyebrow">
                FEEL
              </p>

              <h2>YOUR FEEL.</h2>

              <p className="flo-configurator__intro">
                Your racket's feel comes from the construction you have
                selected. This is an expected feel profile based on those
                choices, rather than a separate playability setting.
              </p>

              <div className="flo-configurator__feel-controls">

                <div className="flo-configurator__feel-control">
                  <div className="flo-configurator__feel-head">
                    <div>
                      <span>CORE RESPONSE</span>
                      <strong>{foam || "NOT SELECTED"}</strong>
                    </div>
                    <p>
                      {foam === "Soft EVA"
                        ? "A softer and more forgiving contact with more rebound assistance."
                        : foam === "Medium EVA"
                          ? "A middle-ground response between softness, rebound and firmness."
                          : foam === "Hard EVA"
                            ? "A firmer and more direct contact with less deformation on impact."
                            : foam === "Soft–Hard–Soft"
                              ? "A layered response designed to combine a softer initial contact with added support underneath."
                              : foam === "Hard–Soft–Hard"
                                ? "A layered, firmer construction with a softer internal layer moderating the response."
                                : "Select a foam construction to define the core response."}
                    </p>
                  </div>
                </div>

                <div className="flo-configurator__feel-control">
                  <div className="flo-configurator__feel-head">
                    <div>
                      <span>FACE RESPONSE</span>
                      <strong>{surface || "NOT SELECTED"}</strong>
                    </div>
                    <p>
                      {surface === "Fibreglass"
                        ? "A more elastic face with a softer sensation at contact."
                        : surface === "50/50 Carbon"
                          ? "A blended face intended to sit between fibreglass elasticity and a more direct carbon response."
                          : surface === "3K Carbon"
                            ? "A carbon face with a relatively responsive and direct sensation."
                            : surface === "12K Carbon"
                              ? "A firmer carbon-face response with a more defined sensation at impact."
                              : surface === "18K Carbon"
                                ? "A firm and direct carbon-face sensation."
                                : surface === "24K Carbon"
                                  ? "A dense, firm face response intended to feel direct on contact."
                                  : surface === "Forged Carbon"
                                    ? "A distinctive carbon construction with a solid, direct face sensation."
                                    : "Select a surface to define the face response."}
                    </p>
                  </div>
                </div>

                <div className="flo-configurator__feel-control">
                  <div className="flo-configurator__feel-head">
                    <div>
                      <span>HANDLING</span>
                      <strong>{weight || "NOT SELECTED"}</strong>
                    </div>
                    <p>
                      {weight === "345–355 g"
                        ? "The lightest range should feel quicker and easier to move through the swing."
                        : weight === "355–365 g"
                          ? "The middle range should give a more neutral balance between manoeuvrability and substance."
                          : weight === "365–375 g"
                            ? "The heavier range should feel more substantial and planted through the swing."
                            : "Select a weight range to define the handling direction."}
                    </p>
                  </div>
                </div>

                <div className="flo-configurator__feel-control">
                  <div className="flo-configurator__feel-head">
                    <div>
                      <span>FACE STRUCTURE</span>
                      <strong>
                        {holes ? `${holes} HOLES` : "NOT SELECTED"}
                      </strong>
                    </div>
                    <p>
                      {holes === "1"
                        ? "A very low-hole construction that keeps more material in the face and produces the firmest structural direction."
                        : holes === "12"
                          ? "A low-hole pattern that keeps the face comparatively firm."
                          : holes === "24"
                            ? "A moderately low-hole construction with more face material retained."
                            : holes === "36"
                              ? "The FLO baseline hole pattern, giving a more neutral structural response."
                              : holes === "48"
                                ? "A higher-hole construction that allows more flexibility through the face."
                                : holes === "53"
                                  ? "The highest-hole option, giving the most flexible structural direction in the current range."
                                  : "Select a hole pattern to define the face structure."}
                    </p>
                  </div>
                </div>

                <div className="flo-configurator__feel-control">
                  <div className="flo-configurator__feel-head">
                    <div>
                      <span>INTERNAL TECHNOLOGY</span>
                      <strong>
                        {internalTechnology || "STANDARD"}
                      </strong>
                    </div>
                    <p>
                      {internalTechnology === "FLO Core"
                        ? "FLO Core is intended to make the effective response around the central hitting area more forgiving."
                        : internalTechnology === "FLO Air"
                          ? "FLO Air changes the internal construction with an output-led response direction."
                          : internalTechnology === "FLO Shock"
                            ? "FLO Shock is intended to soften the transmitted sensation and add comfort."
                            : "Standard keeps the internal construction neutral without an additional FLO technology layer."}
                    </p>
                  </div>
                </div>

                <div className="flo-configurator__feel-control">
                  <div className="flo-configurator__feel-head">
                    <div>
                      <span>SURFACE FEEL</span>
                      <strong>
                        {[finish, texture]
                          .filter(Boolean)
                          .join(" + ") || "NOT SELECTED"}
                      </strong>
                    </div>
                    <p>
                      {finish === "Sanded"
                        ? "The sanded finish adds surface roughness. A separate 3D pattern is not used with this finish."
                        : texture && texture !== "Smooth"
                          ? `${finish || "The selected finish"} is combined with ${texture} to add a raised surface texture.`
                          : finish
                            ? `${finish} keeps the surface treatment clean without an additional raised 3D pattern.`
                            : "Select a finish and texture to define the final surface sensation."}
                    </p>
                  </div>
                </div>

              </div>
            </section>
          )}

          {currentStage === 4 && (
            <section className="flo-configurator__stage-content">
              <p className="flo-configurator__eyebrow">
                LOOK
              </p>

              <h2>MAKE IT YOURS.</h2>

              <p className="flo-configurator__intro">
                The performance build stays intact
                while you define the visual finish
                of your racket.
              </p>

              <div className="flo-configurator__face-switch">
                <button
                  type="button"
                  className={
                    activeFace === "A"
                      ? "flo-configurator__face-button flo-configurator__face-button--active"
                      : "flo-configurator__face-button"
                  }
                  onClick={() => setActiveFace("A")}
                >
                  <span>FACE</span>
                  <strong>A</strong>
                </button>

                <button
                  type="button"
                  className={
                    activeFace === "B"
                      ? "flo-configurator__face-button flo-configurator__face-button--active"
                      : "flo-configurator__face-button"
                  }
                  onClick={() => setActiveFace("B")}
                >
                  <span>FACE</span>
                  <strong>B</strong>
                </button>
              </div>

              <div className="flo-configurator__look-section">
                <div className="flo-configurator__look-head">
                  <span>FINISH</span>
                  <strong>{finish || "SELECT"}</strong>
                </div>

                <div className="flo-configurator__choices">
                  {optionsFor("FINISH").map(
                    (option) => {
                      const selected =
                        finish === option.name;

                      return (
                        <button
                          key={option.id}
                          type="button"
                          className={
                            selected
                              ? "flo-configurator__choice flo-configurator__choice--selected"
                              : "flo-configurator__choice"
                          }
                          aria-pressed={selected}
                          onClick={() =>
                            selectOption(
                              "FINISH",
                              option.name,
                            )
                          }
                        >
                          {option.name}
                        </button>
                      );
                    },
                  )}
                </div>

                <p>
                  Finish changes the visual surface
                  and how light reflects from the
                  racket.
                </p>
              </div>

              <div className="flo-configurator__look-section">
                <div className="flo-configurator__look-head">
                  <span>TEXTURE</span>
                  <strong>{texture || "SELECT"}</strong>
                </div>

                <div className="flo-configurator__choices">
                  {optionsFor("TEXTURE").map(
                    (option) => {
                      const selected =
                        texture === option.name;

                      return (
                        <button
                          key={option.id}
                          type="button"
                          className={
                            selected
                              ? "flo-configurator__choice flo-configurator__choice--selected"
                              : "flo-configurator__choice"
                          }
                          aria-pressed={selected}
                          onClick={() =>
                            selectOption(
                              "TEXTURE",
                              option.name,
                            )
                          }
                        >
                          {option.name}
                        </button>
                      );
                    },
                  )}
                </div>

                <p>
                  {finish === "Sanded"
                    ? "3D texture is unavailable with Sanded finish."
                    : "Texture updates the racket surface while keeping the technical build connected."}
                </p>
              </div>

              <div className="flo-configurator__look-section">
                <div className="flo-configurator__look-head">
                  <span>DESIGN TEMPLATE</span>
                  <strong>SELECT</strong>
                </div>

                <p>
                  Choose from FLO-approved vector design templates.
                  Every available template has already been prepared
                  for production, so the visual structure stays within
                  designs we know can be manufactured correctly.
                </p>

                <div className="flo-configurator__coming-layer">
                  <span>DESIGN TEMPLATE LIBRARY</span>
                  <p>
                    Approved FLO face templates will appear here as
                    their production-ready vector assets are added.
                  </p>
                </div>
              </div>

              <div className="flo-configurator__look-section">
                <div className="flo-configurator__look-head">
                  <span>PANTONE COLOURS</span>
                  <strong>SOLID COATED ONLY</strong>
                </div>

                <p>
                  Every production colour must be selected
                  from the approved Pantone Solid Coated
                  palette. Screen colours are previews only.
                  The Pantone C reference is the production
                  specification.
                </p>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fit, minmax(145px, 1fr))",
                    gap: "10px",
                    marginTop: "18px",
                  }}
                >
                  {colorPresets.map((preset) => {
                    const selected =
                      selectedColorPreset ===
                      preset.name;

                    return (
                      <button
                        key={preset.name}
                        type="button"
                        className={
                          selected
                            ? "flo-configurator__choice flo-configurator__choice--selected"
                            : "flo-configurator__choice"
                        }
                        aria-pressed={selected}
                        onClick={() =>
                          applyColorPreset(
                            preset.name,
                            preset.colors,
                          )
                        }
                      >
                        <span
                          style={{
                            display: "flex",
                            justifyContent: "center",
                            gap: "4px",
                            marginBottom: "9px",
                          }}
                        >
                          {[
                            preset.colors.face,
                            preset.colors.neck,
                            preset.colors.accents,
                            preset.colors.text,
                          ].map((code, index) => (
                            <span
                              key={`${preset.name}-${index}`}
                              style={{
                                width: "18px",
                                height: "18px",
                                borderRadius: "50%",
                                background:
                                  pantoneHex(code),
                                border:
                                  "1px solid rgba(0,0,0,.2)",
                              }}
                            />
                          ))}
                        </span>

                        {preset.name}
                      </button>
                    );
                  })}
                </div>

                {[
                  ["FACE", "face", facePantone],
                  ["NECK", "neck", neckPantone],
                  [
                    "ACCENTS",
                    "accents",
                    accentsPantone,
                  ],
                  ["TEXT", "text", textPantone],
                ].map(
                  ([label, zone, selectedPantone]) => (
                    <div
                      key={zone}
                      style={{
                        marginTop: "22px",
                        paddingTop: "18px",
                        borderTop:
                          "1px solid rgba(0,0,0,.1)",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent:
                            "space-between",
                          gap: "12px",
                          alignItems: "center",
                          marginBottom: "12px",
                        }}
                      >
                        <strong
                          style={{
                            fontSize: "11px",
                            letterSpacing: ".08em",
                          }}
                        >
                          {label}
                        </strong>

                        <span
                          style={{
                            fontSize: "9px",
                            opacity: 0.55,
                          }}
                        >
                          {selectedPantone}
                        </span>
                      </div>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns:
                            "repeat(5, minmax(0, 1fr))",
                          gap: "8px",
                        }}
                      >
                        {pantonePalette.map(
                          (color) => {
                            const selected =
                              selectedPantone ===
                              color.code;

                            return (
                              <button
                                key={`${zone}-${color.code}`}
                                type="button"
                                title={`${color.label} — ${color.code}`}
                                aria-label={`${label}: ${color.code}`}
                                aria-pressed={selected}
                                onClick={() =>
                                  updateDesignColor(
                                    zone as
                                      | "face"
                                      | "neck"
                                      | "accents"
                                      | "text",
                                    color.code,
                                  )
                                }
                                style={{
                                  position:
                                    "relative",
                                  height: "44px",
                                  border: selected
                                    ? "2px solid #ff8c00"
                                    : "1px solid rgba(0,0,0,.18)",
                                  background:
                                    color.preview,
                                  cursor: "pointer",
                                }}
                              >
                                {selected && (
                                  <span
                                    style={{
                                      position:
                                        "absolute",
                                      inset: "4px",
                                      border:
                                        "1px solid rgba(255,255,255,.8)",
                                      pointerEvents:
                                        "none",
                                    }}
                                  />
                                )}
                              </button>
                            );
                          },
                        )}
                      </div>
                    </div>
                  ),
                )}

                <p
                  style={{
                    marginTop: "18px",
                    opacity: 0.6,
                  }}
                >
                  Your signature automatically uses
                  the selected Text Pantone colour.
                </p>
              </div>

              <div className="flo-configurator__look-section">
                <div className="flo-configurator__look-head">
                  <span>PREMIUM FLO FINISH</span>
                  <strong>INCLUDED</strong>
                </div>

                <p>
                  The Premium FLO visual finish is applied to every
                  custom FLO racket. It remains consistent regardless
                  of the selected design template or technical build.
                </p>
              </div>

              <div className="flo-configurator__look-section">
                <div className="flo-configurator__look-head">
                  <span>SIGNATURE</span>
                  <strong>
                    {signatureStrokes.length > 0
                      ? "DRAWN"
                      : "OPTIONAL"}
                  </strong>
                </div>

                <p>
                  Add your signature directly on screen.
                  Production placement is fixed to the
                  lower-right area of the racket face,
                  above the throat and inside the approved
                  print zone.
                </p>

                <div
                  style={{
                    marginTop: "18px",
                    padding: "14px",
                    border:
                      "1px solid rgba(0,0,0,.18)",
                    background: "#f7f7f4",
                  }}
                >
                  <canvas
                    ref={signatureCanvasRef}
                    aria-label="Draw your signature"
                    onPointerDown={beginSignature}
                    onPointerMove={continueSignature}
                    onPointerUp={finishSignature}
                    onPointerCancel={finishSignature}
                    style={{
                      display: "block",
                      width: "100%",
                      height: "150px",
                      cursor: "crosshair",
                      touchAction: "none",
                      background: "#ffffff",
                      border:
                        "1px dashed rgba(0,0,0,.25)",
                    }}
                  />

                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "10px",
                      marginTop: "12px",
                    }}
                  >
                    <button
                      type="button"
                      className="flo-configurator__choice"
                      onClick={clearSignature}
                    >
                      CLEAR
                    </button>

                    <button
                      type="button"
                      className="flo-configurator__choice flo-configurator__choice--selected"
                      onClick={saveSignature}
                    >
                      SAVE SIGNATURE
                    </button>
                  </div>

                  <small
                    style={{
                      display: "block",
                      marginTop: "10px",
                      opacity: 0.6,
                    }}
                  >
                    Signature colour follows your
                    selected Text Colour. Placement:
                    lower-right face.
                  </small>
                </div>
              </div>

              <div className="flo-configurator__look-summary">
                <div>
                  <span>VIEWING</span>
                  <strong>FACE {activeFace}</strong>
                </div>

                <div>
                  <span>FINISH</span>
                  <strong>{finish || "—"}</strong>
                </div>

                <div>
                  <span>TEXTURE</span>
                  <strong>{texture || "—"}</strong>
                </div>
              </div>

              <div className="flo-configurator__coming-layer">
                <span>COMING WITH PRODUCTION ASSETS</span>
                <p>
                  Base colour, Face A graphics,
                  Face B graphics, frame colour,
                  FLO logo, grip, strap and the
                  final 3D-pattern library will
                  appear here once their real visual
                  assets are connected to the
                  configurator library.
                </p>
              </div>
            </section>
          )}

          {currentStage === 5 && (
            <section className="flo-configurator__stage-content">
              <p className="flo-configurator__eyebrow">
                YOUR FLO
              </p>

              <h2>READY.</h2>

              <p className="flo-configurator__intro">
                This is your current racket build.
                Review every specification before it
                moves into the order and production
                flow.
              </p>

              <div
                className={
                  dnaChangeCount > 0
                    ? "flo-configurator__dna-status flo-configurator__dna-status--changed"
                    : "flo-configurator__dna-status"
                }
              >
                <span>DNA</span>
                <strong>
                  {dnaChangeCount === 0
                    ? "ORIGINAL DNA BUILD"
                    : dnaChangeCount === 1
                      ? "1 CHANGE FROM YOUR DNA"
                      : `${dnaChangeCount} CHANGES FROM YOUR DNA`}
                </strong>
              </div>

              <div className="flo-configurator__specs">
                {specs.map(([label, value]) => (
                  <div
                    className="flo-configurator__spec"
                    key={label}
                  >
                    <span>{label}</span>
                    <strong>{value || "—"}</strong>
                  </div>
                ))}
              </div>

              <div className="flo-configurator__build-code-card">
                <span>BUILD CODE</span>
                <strong>{build.buildCode}</strong>
              </div>

              {readyState === "ready" && (
                <div className="flo-configurator__ready-card">
                  <span>BUILD STATUS</span>
                  <strong>READY TO ORDER</strong>
                  <p>
                    Your FLO specification is confirmed
                    and ready for the Shopify order
                    handoff.
                  </p>
                </div>
              )}

              {readyState === "error" && (
                <div
                  className="flo-configurator__ready-error"
                  role="alert"
                >
                  {readyError ||
                    "Your FLO could not be confirmed."}
                </div>
              )}
            </section>
          )}

          <div
            className={`flo-configurator__save-status flo-configurator__save-status--${saveState}`}
            aria-live="polite"
          >
            {saveState === "saving" && (
              <span>SAVING YOUR FLO...</span>
            )}

            {saveState === "saved" && (
              <span>BUILD SAVED</span>
            )}

            {saveState === "error" && (
              <span>
                {saveError ||
                  "YOUR BUILD COULD NOT BE SAVED"}
              </span>
            )}
          </div>

          {currentStage < 5 ? (
            <button
              type="button"
              className="flo-configurator__continue"
              onClick={() =>
                setCurrentStage((stage) =>
                  Math.min(stage + 1, 5),
                )
              }
            >
              CONTINUE
              <span aria-hidden="true">→</span>
            </button>
          ) : (
            <button
              type="button"
              className={
                readyState === "ready"
                  ? "flo-configurator__continue flo-configurator__continue--ready"
                  : "flo-configurator__continue"
              }
              disabled={
                readyState === "confirming" ||
                readyState === "ready" ||
                saveState === "saving"
              }
              onClick={() =>
                void confirmBuildReady()
              }
            >
              {readyState === "confirming"
                ? "CONFIRMING YOUR FLO..."
                : readyState === "ready"
                  ? "YOUR FLO IS READY"
                  : "CONFIRM MY FLO"}
              <span aria-hidden="true">
                {readyState === "ready"
                  ? "✓"
                  : "→"}
              </span>
            </button>
          )}
        </aside>
      </div>

      <style>{`
        .flo-configurator {
          --flo-orange: #ff8c00;
          --flo-black: #050505;
          --flo-white: #f7f7f4;
          min-height: 100vh;
          background: var(--flo-white);
          color: var(--flo-black);
          font-family: inherit;
        }

        .flo-configurator * {
          box-sizing: border-box;
        }

        .flo-configurator__topbar {
          min-height: 76px;
          padding: 0 32px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid rgba(0,0,0,.15);
        }

        .flo-configurator__brand,
        .flo-configurator__code,
        .flo-configurator__dna-label {
          margin: 0;
          text-transform: uppercase;
        }

        .flo-configurator__brand {
          font-size: 21px;
          font-weight: 800;
          letter-spacing: -.04em;
        }

        .flo-configurator__code {
          margin-top: 2px;
          font-size: 9px;
          letter-spacing: .1em;
          opacity: .45;
        }

        .flo-configurator__dna-label {
          color: var(--flo-orange);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: .13em;
        }

        .flo-configurator__layout {
          height: calc(100dvh - 76px);
          min-height: 0;
          display: grid;
          grid-template-columns:
            minmax(0, 1.65fr)
            minmax(360px, .75fr);
          overflow: hidden;
        }

        .flo-configurator__stage {
          position: relative;
          height: 100%;
          min-height: 0;
          display: grid;
          place-items: center;
          background:
            radial-gradient(
              circle at center,
              #efefeb 0%,
              #e5e5e0 55%,
              #dcdcd7 100%
            );
          overflow: hidden;
        }

        .flo-configurator__3d-loading {
          position: absolute;
          inset: 0;
          display: grid;
          place-items: center;
          background:
            radial-gradient(
              circle at center,
              #efefeb 0%,
              #e5e5e0 55%,
              #dcdcd7 100%
            );
          z-index: 1;
        }

        .flo-configurator__3d-loading span {
          color: var(--flo-orange);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: .14em;
        }

        .flo-racket-stage {
          position: absolute;
          inset: 0;
        }

        .flo-racket-stage canvas {
          display: block;
          width: 100% !important;
          height: 100% !important;
          touch-action: none;
        }

        .flo-configurator__stage-label {
          position: absolute;
          top: 26px;
          left: 28px;
          z-index: 2;
          pointer-events: none;
        }

        .flo-configurator__stage-label p {
          margin: 0;
          color: var(--flo-orange);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: .14em;
        }

        .flo-configurator__stage-label span {
          display: block;
          margin-top: 7px;
          font-size: 9px;
          letter-spacing: .08em;
          opacity: .42;
        }

        .flo-configurator__panel {
          padding: clamp(34px, 5vw, 70px);
          display: flex;
          flex-direction: column;
          height: 100%;
          min-height: 0;
          overflow-y: auto;
          overscroll-behavior: contain;
          border-left: 1px solid rgba(0,0,0,.15);
          background: #fff;
        }

        .flo-configurator__stages {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          margin: -18px 0 34px;
          border-top: 1px solid rgba(0,0,0,.12);
          border-bottom: 1px solid rgba(0,0,0,.12);
        }

        .flo-configurator__stage-nav {
          appearance: none;
          min-width: 0;
          padding: 13px 8px 12px;
          display: grid;
          gap: 4px;
          border: 0;
          border-right: 1px solid rgba(0,0,0,.09);
          background: transparent;
          color: inherit;
          text-align: left;
          cursor: pointer;
          opacity: .34;
        }

        .flo-configurator__stage-nav:last-child {
          border-right: 0;
        }

        .flo-configurator__stage-nav span {
          font-size: 8px;
          font-weight: 700;
          letter-spacing: .08em;
        }

        .flo-configurator__stage-nav strong {
          overflow: hidden;
          font-size: 8px;
          font-weight: 700;
          letter-spacing: .045em;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .flo-configurator__stage-nav--active {
          color: var(--flo-orange);
          opacity: 1;
        }

        .flo-configurator__stage-nav--complete {
          opacity: .68;
        }

        .flo-configurator__eyebrow {
          margin: 0 0 14px;
          color: var(--flo-orange);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: .13em;
        }

        .flo-configurator__panel h2 {
          margin: 0;
          font-size: clamp(38px, 4vw, 64px);
          line-height: .9;
          letter-spacing: -.055em;
          text-transform: uppercase;
        }

        .flo-configurator__intro {
          max-width: 420px;
          margin: 25px 0 0;
          font-size: 14px;
          line-height: 1.6;
          opacity: .62;
        }

        .flo-configurator__specs {
          margin-top: 38px;
          border-top: 1px solid rgba(0,0,0,.15);
        }

        .flo-configurator__spec {
          min-height: 46px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          border-bottom: 1px solid rgba(0,0,0,.1);
        }

        .flo-configurator__spec span {
          font-size: 10px;
          letter-spacing: .08em;
          text-transform: uppercase;
          opacity: .45;
        }

        .flo-configurator__spec strong {
          text-align: right;
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
        }

        .flo-configurator__save-status {
          min-height: 30px;
          margin-top: 20px;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          font-size: 8px;
          font-weight: 700;
          letter-spacing: .1em;
          text-transform: uppercase;
          opacity: .5;
        }

        .flo-configurator__save-status--saving {
          color: var(--flo-orange);
          opacity: 1;
        }

        .flo-configurator__save-status--saved {
          color: var(--flo-black);
        }

        .flo-configurator__save-status--error {
          color: #b42318;
          opacity: 1;
        }

        .flo-configurator__continue {
          margin-top: auto;
          min-height: 54px;
          padding: 0 18px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border: 0;
          background: var(--flo-black);
          color: #fff;
          font: inherit;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: .1em;
          cursor: pointer;
        }

        .flo-configurator__continue span {
          color: var(--flo-orange);
        }

        .flo-configurator__continue:disabled {
          cursor: default;
          opacity: .7;
        }

        .flo-configurator__continue--ready {
          background: var(--flo-orange);
          color: var(--flo-black);
        }

        .flo-configurator__continue--ready span {
          color: var(--flo-black);
        }

        .flo-configurator__ready-card {
          margin-top: 18px;
          padding: 18px;
          border: 1px solid var(--flo-orange);
          background: rgba(255,140,0,.07);
        }

        .flo-configurator__ready-card span {
          display: block;
          margin-bottom: 7px;
          color: var(--flo-orange);
          font-size: 8px;
          font-weight: 800;
          letter-spacing: .11em;
        }

        .flo-configurator__ready-card strong {
          display: block;
          font-size: 13px;
          letter-spacing: .04em;
        }

        .flo-configurator__ready-card p {
          margin: 9px 0 0;
          font-size: 10px;
          line-height: 1.55;
          opacity: .58;
        }

        .flo-configurator__ready-error {
          margin-top: 18px;
          padding: 14px;
          border: 1px solid #b42318;
          color: #b42318;
          font-size: 9px;
          line-height: 1.5;
        }

        @media (max-width: 800px) {
          .flo-configurator__topbar {
            min-height: 64px;
            padding: 0 18px;
          }

          .flo-configurator__layout {
            display: grid;
            grid-template-columns: 1fr;
            grid-template-rows:
              minmax(250px, 44dvh)
              minmax(0, 1fr);
            height: calc(100dvh - 64px);
            min-height: 0;
            overflow: hidden;
          }

          .flo-configurator__stage {
            height: 100%;
            min-height: 0;
          }

          .flo-configurator__panel {
            height: 100%;
            min-height: 0;
            overflow-y: auto;
            overscroll-behavior: contain;
            padding: 34px 20px;
            border-left: 0;
            border-top: 1px solid rgba(0,0,0,.15);
          }

          .flo-configurator__continue {
            margin-top: 34px;
          }

          .flo-configurator__dna-hero {
            grid-template-columns: 1fr;
          }

          .flo-configurator__dna-hero > div {
            border-right: 0;
            border-bottom: 1px solid rgba(0,0,0,.1);
          }

          .flo-configurator__dna-hero > div:last-child {
            border-bottom: 0;
          }
        }
        .flo-configurator__stage-content {
          width: 100%;
          animation: floStageIn 180ms ease;
        }

        @keyframes floStageIn {
          from {
            opacity: 0;
            transform: translateY(5px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .flo-configurator__dna-hero {
          margin-top: 30px;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          border-top: 1px solid rgba(0,0,0,.14);
          border-bottom: 1px solid rgba(0,0,0,.14);
        }

        .flo-configurator__dna-hero > div {
          min-width: 0;
          padding: 18px 14px;
          border-right: 1px solid rgba(0,0,0,.1);
        }

        .flo-configurator__dna-hero > div:last-child {
          border-right: 0;
        }

        .flo-configurator__dna-hero span,
        .flo-configurator__foundation-spec span,
        .flo-configurator__reasoning > span,
        .flo-configurator__feel-grid article > span,
        .flo-configurator__look-current span,
        .flo-configurator__coming-layer > span,
        .flo-configurator__build-code-card span {
          display: block;
          margin-bottom: 7px;
          font-size: 8px;
          font-weight: 700;
          letter-spacing: .1em;
          text-transform: uppercase;
          opacity: .43;
        }

        .flo-configurator__dna-hero strong {
          display: block;
          overflow-wrap: anywhere;
          font-size: 12px;
          line-height: 1.3;
          text-transform: uppercase;
        }

        .flo-configurator__dna-foundation {
          margin-top: 24px;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          border-top: 1px solid rgba(0,0,0,.1);
        }

        .flo-configurator__foundation-spec {
          min-height: 58px;
          padding: 13px 0;
          border-bottom: 1px solid rgba(0,0,0,.1);
        }

        .flo-configurator__foundation-spec:nth-child(odd) {
          padding-right: 16px;
          border-right: 1px solid rgba(0,0,0,.1);
        }

        .flo-configurator__foundation-spec:nth-child(even) {
          padding-left: 16px;
        }

        .flo-configurator__foundation-spec strong {
          font-size: 11px;
          text-transform: uppercase;
        }

        .flo-configurator__reasoning,
        .flo-configurator__coming-layer {
          margin-top: 26px;
          padding: 18px;
          border: 1px solid rgba(0,0,0,.11);
          background: #f8f8f5;
        }

        .flo-configurator__reasoning p,
        .flo-configurator__coming-layer p {
          margin: 0;
          font-size: 12px;
          line-height: 1.65;
          opacity: .68;
        }

        .flo-configurator__feel-controls {
          margin-top: 30px;
          display: grid;
          gap: 12px;
        }

        .flo-configurator__feel-control {
          padding: 18px;
          border: 1px solid rgba(0,0,0,.11);
          background: #fff;
        }

        .flo-configurator__feel-head {
          display: grid;
          grid-template-columns: minmax(120px, .7fr) 1.3fr;
          gap: 18px;
          align-items: start;
        }

        .flo-configurator__feel-head span {
          display: block;
          margin-bottom: 6px;
          font-size: 8px;
          font-weight: 700;
          letter-spacing: .1em;
          opacity: .43;
        }

        .flo-configurator__feel-head strong {
          font-size: 12px;
          letter-spacing: .025em;
        }

        .flo-configurator__feel-head p {
          margin: 0;
          font-size: 10px;
          line-height: 1.5;
          opacity: .5;
        }

        .flo-configurator__feel-options {
          margin-top: 15px;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 6px;
        }

        .flo-configurator__feel-options--four {
          grid-template-columns: repeat(2, 1fr);
        }

        .flo-configurator__feel-option {
          appearance: none;
          min-height: 38px;
          padding: 8px 9px;
          border: 1px solid rgba(0,0,0,.14);
          background: transparent;
          color: inherit;
          font: inherit;
          font-size: 8px;
          font-weight: 700;
          letter-spacing: .055em;
          cursor: pointer;
          transition:
            background 150ms ease,
            border-color 150ms ease,
            color 150ms ease;
        }

        .flo-configurator__feel-option:hover {
          border-color: rgba(0,0,0,.5);
        }

        .flo-configurator__feel-option--selected {
          border-color: var(--flo-black);
          background: var(--flo-black);
          color: var(--flo-white);
        }

        .flo-configurator__feel-control small {
          display: block;
          margin-top: 12px;
          font-size: 9px;
          line-height: 1.55;
          opacity: .48;
        }

        .flo-configurator__feel-grid {
          margin-top: 30px;
          display: grid;
          gap: 10px;
        }

        .flo-configurator__feel-grid article {
          padding: 17px;
          border: 1px solid rgba(0,0,0,.11);
        }

        .flo-configurator__feel-grid article strong {
          display: block;
          margin-bottom: 8px;
          font-size: 13px;
          text-transform: uppercase;
        }

        .flo-configurator__feel-grid article p {
          margin: 0;
          font-size: 11px;
          line-height: 1.55;
          opacity: .56;
        }

        .flo-configurator__face-switch {
          margin-top: 30px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
        }

        .flo-configurator__face-button {
          appearance: none;
          min-height: 58px;
          padding: 12px 14px;
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          border: 1px solid rgba(0,0,0,.13);
          background: transparent;
          color: inherit;
          cursor: pointer;
        }

        .flo-configurator__face-button span {
          font-size: 8px;
          font-weight: 700;
          letter-spacing: .1em;
          opacity: .42;
        }

        .flo-configurator__face-button strong {
          font-size: 22px;
          line-height: 1;
        }

        .flo-configurator__face-button--active {
          border-color: var(--flo-black);
          background: var(--flo-black);
          color: var(--flo-white);
        }

        .flo-configurator__face-button--active span {
          color: var(--flo-orange);
          opacity: 1;
        }

        .flo-configurator__look-section {
          margin-top: 22px;
          padding-top: 18px;
          border-top: 1px solid rgba(0,0,0,.12);
        }

        .flo-configurator__look-head {
          margin-bottom: 12px;
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 18px;
        }

        .flo-configurator__look-head span {
          font-size: 9px;
          font-weight: 700;
          letter-spacing: .1em;
          opacity: .45;
        }

        .flo-configurator__look-head strong {
          font-size: 10px;
          text-transform: uppercase;
        }

        .flo-configurator__look-section > p {
          margin: 11px 0 0;
          font-size: 9px;
          line-height: 1.55;
          opacity: .46;
        }

        .flo-configurator__look-summary {
          margin-top: 26px;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          border-top: 1px solid rgba(0,0,0,.12);
          border-bottom: 1px solid rgba(0,0,0,.12);
        }

        .flo-configurator__look-summary > div {
          min-width: 0;
          padding: 14px 10px;
          border-right: 1px solid rgba(0,0,0,.09);
        }

        .flo-configurator__look-summary > div:last-child {
          border-right: 0;
        }

        .flo-configurator__look-summary span {
          display: block;
          margin-bottom: 6px;
          font-size: 8px;
          font-weight: 700;
          letter-spacing: .09em;
          opacity: .4;
        }

        .flo-configurator__look-summary strong {
          display: block;
          overflow-wrap: anywhere;
          font-size: 10px;
          text-transform: uppercase;
        }

        .flo-configurator__look-current {
          margin-top: 30px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          border-top: 1px solid rgba(0,0,0,.12);
          border-bottom: 1px solid rgba(0,0,0,.12);
        }

        .flo-configurator__look-current > div {
          padding: 18px 14px;
        }

        .flo-configurator__look-current > div:first-child {
          border-right: 1px solid rgba(0,0,0,.1);
        }

        .flo-configurator__look-current strong {
          font-size: 12px;
          text-transform: uppercase;
        }

        .flo-configurator__build-code-card {
          margin-top: 26px;
          padding: 18px;
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 20px;
          border: 1px solid rgba(255,140,0,.34);
          background: rgba(255,140,0,.05);
        }

        .flo-configurator__build-code-card span {
          margin: 0;
          color: var(--flo-orange);
          opacity: 1;
        }

        .flo-configurator__build-code-card strong {
          font-size: 12px;
          letter-spacing: .08em;
        }

        .flo-configurator__dna-status {
          margin-top: 24px;
          min-height: 42px;
          padding: 0 14px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          border: 1px solid rgba(0,0,0,.12);
          background: #f8f8f5;
        }

        .flo-configurator__dna-status span {
          color: var(--flo-orange);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: .12em;
        }

        .flo-configurator__dna-status strong {
          font-size: 9px;
          font-weight: 700;
          letter-spacing: .08em;
          text-align: right;
        }

        .flo-configurator__dna-status--changed {
          border-color: rgba(255,140,0,.38);
          background: rgba(255,140,0,.055);
        }

        .flo-configurator__controls {
          display: grid;
          gap: 24px;
          margin: 30px 0;
          padding: 26px 0;
          border-top: 1px solid rgba(0,0,0,.12);
          border-bottom: 1px solid rgba(0,0,0,.12);
        }

        .flo-configurator__control {
          display: grid;
          gap: 10px;
        }

        .flo-configurator__control-head {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 16px;
        }

        .flo-configurator__control-head span {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: .11em;
          text-transform: uppercase;
          opacity: .48;
        }

        .flo-configurator__control-head strong {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: .06em;
          text-transform: uppercase;
        }

        .flo-configurator__choices {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
        }

        .flo-configurator__choice {
          appearance: none;
          padding: 9px 12px;
          border: 1px solid rgba(0,0,0,.17);
          border-radius: 999px;
          background: transparent;
          color: inherit;
          font: inherit;
          font-size: 9px;
          font-weight: 650;
          letter-spacing: .045em;
          line-height: 1;
          cursor: pointer;
          transition:
            background 160ms ease,
            border-color 160ms ease,
            color 160ms ease,
            transform 160ms ease;
        }

        .flo-configurator__choice:hover {
          border-color: rgba(0,0,0,.5);
          transform: translateY(-1px);
        }

        .flo-configurator__choice--selected {
          background: var(--flo-black);
          border-color: var(--flo-black);
          color: var(--flo-white);
        }

      `}</style>
    </main>
  );
}
