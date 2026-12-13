import { useState } from "react";
import type { LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";

export async function loader({ request }: LoaderFunctionArgs) {
  await authenticate.public.appProxy(request);
  return null;
}

export default function StandaloneConfiguratorEntry() {
const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function startBuild() {
    setLoading(true);
    setError(null);

    try {
      const createUrl = new URL(
        "/apps/dna/configurator/create",
        window.location.origin,
      );

      const response = await fetch(
        createUrl.toString(),
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/x-www-form-urlencoded",
          },
          credentials: "same-origin",
          body: new URLSearchParams(),
        },
      );

      const data = await response.json();

      if (!response.ok || !data?.ok || !data?.build?.id) {
        throw new Error(
          data?.error || "Could not start configurator.",
        );
      }

      window.location.href = new URL(
        `/apps/dna/configurator/${data.build.id}`,
        window.location.origin,
      ).toString();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not start configurator.",
      );
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        background: "#050505",
        color: "#f5f2eb",
        minHeight: "70vh",
        padding: "96px 24px",
      }}
    >
      <div
        style={{
          width: "min(900px, 100%)",
          margin: "0 auto",
        }}
      >
        <p
          style={{
            color: "#ff8c00",
            fontSize: "11px",
            fontWeight: 800,
            letterSpacing: "0.16em",
          }}
        >
          FLO CONFIGURATOR
        </p>

        <h1
          style={{
            margin: "20px 0 0",
            fontSize: "clamp(48px, 8vw, 96px)",
            lineHeight: 0.92,
            letterSpacing: "-0.05em",
          }}
        >
          BUILD YOUR OWN.
        </h1>

        <p
          style={{
            maxWidth: "620px",
            margin: "30px 0 0",
            color: "#999",
            fontSize: "16px",
            lineHeight: 1.7,
          }}
        >
          Already know what you want? Build your FLO racket
          directly without taking the DNA questionnaire.
        </p>

        <button
          type="button"
          onClick={startBuild}
          disabled={loading}
          style={{
            marginTop: "40px",
            padding: "16px 22px",
            background: "#ff8c00",
            color: "#050505",
            border: 0,
            cursor: loading ? "wait" : "pointer",
            fontWeight: 800,
            fontSize: "12px",
            letterSpacing: "0.08em",
          }}
        >
          {loading ? "STARTING BUILD..." : "START BUILD"}
        </button>

        {error && (
          <p
            style={{
              marginTop: "20px",
              color: "#ff8c00",
            }}
          >
            {error}
          </p>
        )}
      </div>
    </main>
  );
}
