import { Suspense, useRef, useState } from "react";

import type { LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";

import FloRacketStage from "../components/configurator/FloRacketStage";
import prisma from "../db.server";
import { authenticate } from "../shopify.server";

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
  const { build, options } =
    useLoaderData<typeof loader>();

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

  const [saveState, setSaveState] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");

  const [saveError, setSaveError] = useState<
    string | null
  >(null);

  const configurationRef = useRef({
    surface: build.surface,
    foam: build.foam,
    weight: build.weight,
    finish: build.finish,
  });

  const saveQueueRef = useRef<Promise<void>>(
    Promise.resolve(),
  );

  const saveSequenceRef = useRef(0);

  const optionsFor = (category: string) =>
    options.filter(
      (option) => option.category === category,
    );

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

      case "WEIGHT":
        next.weight = name;
        setWeight(name);
        break;

      case "FINISH":
        next.finish = name;
        setFinish(name);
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

        if (next.weight) {
          body.set("weight", next.weight);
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
      build.internalTechnology,
    ],
    ["Texture", build.texture],
    [
      "Holes",
      build.holes?.toString() ?? null,
    ],
    ["Weight", weight],
    ["Finish", finish],
    ["Handle", build.handle],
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
              texture={build.texture}
            />
          </Suspense>

          <div className="flo-configurator__stage-label">
            <p>01 / FOUNDATION</p>
            <span>
              DRAG TO ROTATE · SCROLL TO ZOOM
            </span>
          </div>
        </section>

        <aside className="flo-configurator__panel">
          <p className="flo-configurator__eyebrow">
            {recommendationLabel}
          </p>

          <h2>
            {build.mould || "YOUR DNA BUILD"}
          </h2>

          <p className="flo-configurator__intro">
            Your DNA recommendation has been
            loaded as the starting point. You
            can keep it exactly as recommended
            or customise it.
          </p>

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
                label: "Weight",
                category: "WEIGHT",
                value: weight,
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

          <button
            type="button"
            className="flo-configurator__continue"
          >
            CONTINUE
            <span aria-hidden="true">→</span>
          </button>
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
          min-height: calc(100vh - 76px);
          display: grid;
          grid-template-columns:
            minmax(0, 1.65fr)
            minmax(360px, .75fr);
        }

        .flo-configurator__stage {
          position: relative;
          min-height: 690px;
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
          border-left: 1px solid rgba(0,0,0,.15);
          background: #fff;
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

        @media (max-width: 800px) {
          .flo-configurator__topbar {
            min-height: 64px;
            padding: 0 18px;
          }

          .flo-configurator__layout {
            display: block;
            min-height: 0;
          }

          .flo-configurator__stage {
            min-height: 58vh;
          }

          .flo-configurator__panel {
            padding: 34px 20px;
            border-left: 0;
            border-top: 1px solid rgba(0,0,0,.15);
          }

          .flo-configurator__continue {
            margin-top: 34px;
          }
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
