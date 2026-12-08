import type { LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";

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
  const { build } =
    useLoaderData<typeof loader>();

  const recommendationLabel =
    build.recommendationType === "MORE_CONTROL"
      ? "MORE CONTROL"
      : build.recommendationType ===
          "MORE_ATTACK"
        ? "MORE ATTACK"
        : "BEST MATCH";

  const specs = [
    ["Mould", build.mould],
    ["Surface", build.surface],
    ["Foam", build.foam],
    [
      "Internal",
      build.internalTechnology,
    ],
    ["Texture", build.texture],
    [
      "Holes",
      build.holes?.toString() ?? null,
    ],
    ["Weight", build.weight],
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
          <div className="flo-configurator__stage-copy">
            <p>01 / FOUNDATION</p>

            <h1>YOUR FLO.</h1>

            <span>
              Live 3D racket enters here next.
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

        .flo-configurator__stage-copy {
          text-align: center;
        }

        .flo-configurator__stage-copy p {
          margin: 0 0 16px;
          color: var(--flo-orange);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: .14em;
        }

        .flo-configurator__stage-copy h1 {
          margin: 0;
          font-size: clamp(64px, 9vw, 150px);
          line-height: .82;
          letter-spacing: -.075em;
        }

        .flo-configurator__stage-copy span {
          display: block;
          margin-top: 24px;
          font-size: 12px;
          opacity: .45;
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
      `}</style>
    </main>
  );
}
