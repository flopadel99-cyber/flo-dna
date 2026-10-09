export default function FloDnaLanding() {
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
            maxWidth: "900px",
            margin: 0,
            fontSize: "clamp(52px, 9vw, 118px)",
            lineHeight: 0.9,
            letterSpacing: "-0.055em",
          }}
        >
          FIND YOUR FLO.
        </h1>

        <p
          style={{
            maxWidth: "620px",
            margin: "32px 0 0",
            color: "#a5a5a5",
            fontSize: "16px",
            lineHeight: 1.7,
          }}
        >
          Your racket should respond to how you actually play.
          FLO DNA analyses 48 playing behaviours to build your
          individual equipment profile.
        </p>

        <div
          style={{
            marginTop: "64px",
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
