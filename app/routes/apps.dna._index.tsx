import { useOutletContext } from "react-router";
import type { FloDnaProxyContext } from "./apps.dna";

export default function FloDnaLanding() {
  const { pathPrefix, shop } = useOutletContext<FloDnaProxyContext>();
  const proxyPath =
    shop && pathPrefix
      ? `https://${shop}${pathPrefix}`
      : pathPrefix ?? "";
  const cardStyle = {
    flex: "1 1 320px",
    minHeight: "300px",
    border: "1px solid #2a2a2a",
    padding: "32px",
    background: "#0b0b0b",
    display: "flex",
    flexDirection: "column" as const,
    justifyContent: "space-between",
  };

  const buttonStyle = {
    display: "inline-block",
    marginTop: "28px",
    padding: "14px 18px",
    background: "#ff8c00",
    color: "#050505",
    textDecoration: "none",
    fontSize: "12px",
    fontWeight: 800,
    letterSpacing: "0.08em",
    textTransform: "uppercase" as const,
    width: "fit-content",
  };

  return (
    <main
      style={{
        background: "#050505",
        color: "#f5f2eb",
        minHeight: "100vh",
        padding: "96px 24px",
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
            margin: "0 0 20px",
            color: "#ff8c00",
            fontSize: "11px",
            fontWeight: 800,
            letterSpacing: "0.16em",
          }}
        >
          FLO DNA
        </p>

        <h1
          style={{
            maxWidth: "950px",
            margin: 0,
            fontSize: "clamp(52px, 9vw, 118px)",
            lineHeight: 0.9,
            letterSpacing: "-0.055em",
          }}
        >
          BUILD YOUR FLO.
        </h1>

        <p
          style={{
            maxWidth: "700px",
            margin: "32px 0 0",
            color: "#a5a5a5",
            fontSize: "16px",
            lineHeight: 1.7,
          }}
        >
          Start with FLO DNA and let your playing behaviour guide the build,
          or go straight into the configurator and create your racket yourself.
        </p>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "20px",
            marginTop: "64px",
          }}
        >
          <section style={cardStyle}>
            <div>
              <p
                style={{
                  margin: "0 0 18px",
                  color: "#ff8c00",
                  fontSize: "10px",
                  fontWeight: 800,
                  letterSpacing: "0.14em",
                }}
              >
                PATH 01
              </p>

              <h2
                style={{
                  margin: 0,
                  fontSize: "clamp(30px, 4vw, 48px)",
                  lineHeight: 1,
                }}
              >
                FIND YOUR FLO.
              </h2>

              <p
                style={{
                  margin: "22px 0 0",
                  color: "#999",
                  lineHeight: 1.65,
                  maxWidth: "470px",
                }}
              >
                Take the 48-question FLO DNA test. We analyse your playing
                behaviour, build your equipment profile and recommend a racket
                construction around how you actually play.
              </p>
            </div>

            <a href={`${proxyPath}/test`} style={buttonStyle}>
              Start DNA Test
            </a>
          </section>

          <section style={cardStyle}>
            <div>
              <p
                style={{
                  margin: "0 0 18px",
                  color: "#ff8c00",
                  fontSize: "10px",
                  fontWeight: 800,
                  letterSpacing: "0.14em",
                }}
              >
                PATH 02
              </p>

              <h2
                style={{
                  margin: 0,
                  fontSize: "clamp(30px, 4vw, 48px)",
                  lineHeight: 1,
                }}
              >
                BUILD YOUR OWN.
              </h2>

              <p
                style={{
                  margin: "22px 0 0",
                  color: "#999",
                  lineHeight: 1.65,
                  maxWidth: "470px",
                }}
              >
                Already know what you want? Skip the questionnaire and build
                your racket directly by selecting your mould, surface, foam,
                holes, finish, texture and other available options.
              </p>
            </div>

            <a href={`${proxyPath}/configurator`} style={buttonStyle}>
              Open Configurator
            </a>
          </section>
        </div>

        <div
          style={{
            marginTop: "44px",
            paddingTop: "20px",
            borderTop: "1px solid #292929",
            color: "#777",
            fontSize: "10px",
            letterSpacing: "0.12em",
          }}
        >
          48 QUESTIONS · 10 DNA DIMENSIONS · 8,400 CONSTRUCTIONS
        </div>
      </div>
    </main>
  );
}
