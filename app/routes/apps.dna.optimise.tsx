import {
  useEffect,
  useState,
} from "react";

type OptimisationMode =
  | "dna"
  | "scratch";

type StartingBuild = {
  mould: string | null;
  surface: string;
  foam: string;
  internalTechnology: string;
  texture: string;
  holes: number;
  weight: string;
  balance: string | null;
  handle: string | null;
  matchScore: number;
};

type OptimisationContextResult = {
  ok: boolean;
  dnaTestId?: string;
  mode?: OptimisationMode;
  engineVersion?: string | null;
  sourceRecommendationId?: string | null;
  startingBuild?: StartingBuild | null;
  error?: string;
};

export default function FloDnaOptimisation() {
  const [mode, setMode] =
    useState<OptimisationMode>("dna");

  const [dnaTestId, setDnaTestId] =
    useState<string | null>(null);

  const [
    optimisationContext,
    setOptimisationContext,
  ] =
    useState<OptimisationContextResult | null>(
      null,
    );

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    const hash =
      window.location.hash.replace(
        /^#/,
        "",
      );

    const params =
      new URLSearchParams(hash);

    const resolvedMode: OptimisationMode =
      params.get("mode") === "scratch"
        ? "scratch"
        : "dna";

    const resolvedDnaTestId =
      params.get("dnaTestId");

    setMode(resolvedMode);
    setDnaTestId(resolvedDnaTestId);

    if (!resolvedDnaTestId) {
      setError(
        "This Optimisation session is missing its FLO DNA reference.",
      );
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    async function loadContext() {
      try {
        const requestUrl = new URL(
          "/apps/dna/optimise/context/",
          window.location.origin,
        );

        const proxyParams =
          new URLSearchParams(
            window.location.search,
          );

        proxyParams.forEach(
          (value, key) => {
            requestUrl.searchParams.set(
              key,
              value,
            );
          },
        );

        const body = new URLSearchParams();

        body.set(
          "payload",
          JSON.stringify({
            dnaTestId:
              resolvedDnaTestId,
            mode: resolvedMode,
          }),
        );

        const response = await fetch(
          requestUrl.toString(),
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

        const result =
          (await response.json()) as
            OptimisationContextResult;

        if (cancelled) {
          return;
        }

        if (!response.ok || !result.ok) {
          setError(
            result.error ||
              "We could not load this Optimisation session.",
          );
          return;
        }

        setOptimisationContext(result);
      } catch (loadError) {
        console.error(
          "[FLO Optimisation] Context request failed:",
          loadError,
        );

        if (!cancelled) {
          setError(
            "We could not load this Optimisation session.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadContext();

    return () => {
      cancelled = true;
    };
  }, []);

  const startingBuild =
    optimisationContext?.startingBuild ??
    null;

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#050505",
        color: "#f3f0e9",
        padding: "64px 24px",
        fontFamily:
          "Helvetica Neue, Helvetica, Arial, sans-serif",
      }}
    >
      <div
        style={{
          width: "min(1180px, 100%)",
          margin: "0 auto",
        }}
      >
        <p
          style={{
            margin: 0,
            color: "#ff8c00",
            fontSize: "10px",
            fontWeight: 800,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
          }}
        >
          FLO Optimisation
        </p>

        <h1
          style={{
            maxWidth: "900px",
            margin: "40px 0 0",
            fontSize:
              "clamp(52px, 8vw, 104px)",
            fontWeight: 760,
            lineHeight: 0.88,
            letterSpacing: "-0.065em",
          }}
        >
          {mode === "scratch"
            ? "Build from the ground up."
            : "Refine your FLO."}
        </h1>

        <p
          style={{
            maxWidth: "620px",
            margin: "32px 0 0",
            color: "#8d8d8d",
            fontSize: "15px",
            lineHeight: 1.7,
          }}
        >
          {mode === "scratch"
            ? "Start without a predefined recommendation and build your racket using your own judgement. Every component will remain open for selection."
            : "Your FLO DNA recommendation is the starting point. Keep it, change it or override every part of the build."}
        </p>

        {isLoading && (
          <p
            style={{
              margin: "56px 0 0",
              color: "#8d8d8d",
              fontSize: "12px",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Loading Optimisation context…
          </p>
        )}

        {!isLoading && error && (
          <p
            style={{
              maxWidth: "620px",
              margin: "56px 0 0",
              color: "#ff8c00",
              fontSize: "14px",
              lineHeight: 1.6,
            }}
          >
            {error}
          </p>
        )}

        {!isLoading &&
          !error &&
          mode === "dna" &&
          startingBuild && (
            <section
              style={{
                marginTop: "64px",
                paddingTop: "28px",
                borderTop:
                  "1px solid #292929",
              }}
            >
              <p
                style={{
                  margin: 0,
                  color: "#8d8d8d",
                  fontSize: "10px",
                  fontWeight: 800,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                }}
              >
                DNA Starting Build
              </p>

              <pre
                style={{
                  margin: "24px 0 0",
                  whiteSpace: "pre-wrap",
                  color: "#f3f0e9",
                  fontSize: "13px",
                  lineHeight: 1.7,
                }}
              >
                {JSON.stringify(
                  startingBuild,
                  null,
                  2,
                )}
              </pre>
            </section>
          )}

        {!isLoading &&
          !error &&
          mode === "scratch" && (
            <p
              style={{
                margin: "64px 0 0",
                paddingTop: "28px",
                borderTop:
                  "1px solid #292929",
                color: "#8d8d8d",
                fontSize: "13px",
                lineHeight: 1.7,
              }}
            >
              No DNA build has been preloaded.
              All technical components are open.
            </p>
          )}

        {dnaTestId && (
          <p
            style={{
              margin: "48px 0 0",
              color: "#555",
              fontSize: "9px",
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
            }}
          >
            DNA Test {dnaTestId}
          </p>
        )}
      </div>
    </main>
  );
}
