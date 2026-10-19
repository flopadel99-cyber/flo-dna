import type { LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";

import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import { QUESTIONNAIRE_V1_0 } from "../engine/questionnaire";
import { RESPONSE_LABELS } from "../engine/types";

export const loader = async ({ request, params }: LoaderFunctionArgs) => {
  await authenticate.admin(request);

  const playerId = params.playerId;

  if (!playerId) {
    throw new Response("Player not found", { status: 404 });
  }

  const player = await prisma.player.findUnique({
    where: {
      id: playerId,
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      country: true,
      createdAt: true,

      dnaTests: {
        orderBy: {
          createdAt: "desc",
        },
        take: 1,
        select: {
          id: true,
          questionnaireVersion: true,
          status: true,
          preferredShapes: true,
          submittedAt: true,
          createdAt: true,

          responses: {
            select: {
              questionId: true,
              responseValue: true,
            },
          },

          engineRuns: {
            orderBy: {
              createdAt: "desc",
            },
            take: 1,
            select: {
              id: true,
              engineVersion: true,
              questionMatrixVersion: true,
              componentDnaVersion: true,
              mouldDnaVersion: true,
              runType: true,
              createdAt: true,

              playerDNA: {
                select: {
                  reboundScore: true,
                  reboundConfidence: true,
                  faceStiffnessScore: true,
                  faceStiffnessConfidence: true,
                  foamFirmnessScore: true,
                  foamFirmnessConfidence: true,
                  forgivenessScore: true,
                  forgivenessConfidence: true,
                  manoeuvrabilityScore: true,
                  manoeuvrabilityConfidence: true,
                  stabilityScore: true,
                  stabilityConfidence: true,
                  powerAssistanceScore: true,
                  powerAssistanceConfidence: true,
                  controlScore: true,
                  controlConfidence: true,
                  comfortScore: true,
                  comfortConfidence: true,
                  spinScore: true,
                  spinConfidence: true,
                  behaviourFlags: true,
                  constructionTensions: true,
                  interpretation: true,
                },
              },

              recommendations: {
                orderBy: {
                  rank: "asc",
                },
                select: {
                  id: true,
                  recommendationType: true,
                  mould: true,
                  surface: true,
                  foam: true,
                  internalTechnology: true,
                  texture: true,
                  holes: true,
                  weight: true,
                  balance: true,
                  handle: true,
                  equipmentMatchScore: true,
                  finalScore: true,
                  rank: true,
                  reasoning: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!player) {
    throw new Response("Player not found", { status: 404 });
  }

  const testHistory = await prisma.dNATest.findMany({
    where: {
      playerId: player.id,
    },
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      status: true,
      questionnaireVersion: true,
      submittedAt: true,
      createdAt: true,
      _count: {
        select: {
          responses: true,
        },
      },
      engineRuns: {
        orderBy: {
          createdAt: "desc",
        },
        take: 1,
        select: {
          engineVersion: true,
        },
      },
    },
  });

  const test = player.dnaTests[0] ?? null;
  const engineRun = test?.engineRuns[0] ?? null;

  const responseMap = new Map(
    test?.responses.map((response) => [
      response.questionId,
      response.responseValue,
    ]) ?? [],
  );

  const answers = QUESTIONNAIRE_V1_0.map((question) => {
    const value = responseMap.get(question.id);

    return {
      id: question.id,
      section: question.section,
      statement: question.statement,
      value: value ?? null,
      label:
        value === undefined
          ? "Not answered"
          : RESPONSE_LABELS[
              String(value) as keyof typeof RESPONSE_LABELS
            ],
    };
  });

  return {
    player: {
      id: player.id,
      firstName: player.firstName,
      lastName: player.lastName,
      email: player.email,
      phone: player.phone,
      country: player.country,
      createdAt: player.createdAt.toISOString(),
    },

    test: test
      ? {
          id: test.id,
          questionnaireVersion: test.questionnaireVersion,
          status: test.status,
          preferredShapes: test.preferredShapes,
          submittedAt: test.submittedAt?.toISOString() ?? null,
          createdAt: test.createdAt.toISOString(),
        }
      : null,

    answers,

    testHistory: testHistory.map((historyTest) => ({
      id: historyTest.id,
      status: historyTest.status,
      questionnaireVersion: historyTest.questionnaireVersion,
      responseCount: historyTest._count.responses,
      engineVersion: historyTest.engineRuns[0]?.engineVersion ?? null,
      submittedAt: historyTest.submittedAt?.toISOString() ?? null,
      createdAt: historyTest.createdAt.toISOString(),
    })),

    engineRun: engineRun
      ? {
          engineVersion: engineRun.engineVersion,
          questionMatrixVersion: engineRun.questionMatrixVersion,
          componentDnaVersion: engineRun.componentDnaVersion,
          mouldDnaVersion: engineRun.mouldDnaVersion,
          runType: engineRun.runType,
          createdAt: engineRun.createdAt.toISOString(),
          playerDNA: engineRun.playerDNA,
          recommendations: engineRun.recommendations,
        }
      : null,
  };
};

export default function PlayerDNAProfile() {
  const { player, test, answers, engineRun, testHistory } =
    useLoaderData<typeof loader>();

  return (
    <>
      <style>{`
        .dna-print-report {
          display: none;
        }

        .dna-print-action {
          margin: 14px 0 4px;
        }

        .dna-print-button {
          border: 1px solid #111;
          background: #111;
          color: #fff;
          padding: 10px 16px;
          font: inherit;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        @media print {
          @page {
            size: A4;
            margin: 12mm;
          }

          body * {
            visibility: hidden !important;
          }

          .dna-print-report,
          .dna-print-report * {
            visibility: visible !important;
          }

          .dna-print-report {
            display: block !important;
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            color: #111;
            background: #fff;
            font-family: Arial, Helvetica, sans-serif;
            font-size: 10pt;
            line-height: 1.35;
          }

          .dna-print-section {
            break-inside: avoid;
            margin-top: 18px;
          }

          .dna-print-recommendation {
            break-inside: avoid;
          }

          .dna-print-answers tr {
            break-inside: avoid;
          }
        }
      `}</style>

      <s-page
        heading={`${player.firstName} ${player.lastName}`}
      >
        <s-link href="/app/dna">← Back to DNA Admin</s-link>

        <div className="dna-print-action">
          <button
            type="button"
            className="dna-print-button"
            onClick={() => window.print()}
          >
            Print / Save PDF
          </button>
        </div>

      <s-section heading="Player">
        <div style={gridStyle}>
          <Info label="Email" value={player.email} />
          <Info label="Phone" value={player.phone || "—"} />
          <Info label="Country" value={player.country || "—"} />
          <Info
            label="Player Since"
            value={new Date(player.createdAt).toLocaleDateString()}
          />
        </div>
      </s-section>

      <s-section heading="DNA Test">
        {test ? (
          <div style={gridStyle}>
            <Info label="Status" value={test.status} />
            <Info
              label="Questionnaire"
              value={test.questionnaireVersion}
            />
            <Info
              label="Submitted"
              value={
                test.submittedAt
                  ? new Date(test.submittedAt).toLocaleString()
                  : "Not submitted"
              }
            />
            <Info
              label="Preferred Shape"
              value={
                test.preferredShapes.length > 0
                  ? test.preferredShapes
                      .map((shape) =>
                        shape === "TEARDROP"
                          ? "Teardrop"
                          : shape.charAt(0) + shape.slice(1).toLowerCase(),
                      )
                      .join(", ")
                  : "No Preference"
              }
            />
            <Info
              label="Answers"
              value={`${answers.filter((answer) => answer.value !== null).length} / ${answers.length}`}
            />
            <Info
              label="Engine"
              value={
                engineRun
                  ? `v${engineRun.engineVersion}`
                  : "No engine run"
              }
            />
          </div>
        ) : (
          <s-paragraph>No DNA test found for this player.</s-paragraph>
        )}
      </s-section>

      {engineRun?.playerDNA && (
        <s-section heading="Player DNA">
          <div style={gridStyle}>
            <Info
              label="Rebound"
              value={engineRun.playerDNA.reboundScore.toFixed(2)}
            />
            <Info
              label="Face Stiffness"
              value={engineRun.playerDNA.faceStiffnessScore.toFixed(2)}
            />
            <Info
              label="Foam Firmness"
              value={engineRun.playerDNA.foamFirmnessScore.toFixed(2)}
            />
            <Info
              label="Forgiveness"
              value={engineRun.playerDNA.forgivenessScore.toFixed(2)}
            />
            <Info
              label="Manoeuvrability"
              value={engineRun.playerDNA.manoeuvrabilityScore.toFixed(2)}
            />
            <Info
              label="Stability"
              value={engineRun.playerDNA.stabilityScore.toFixed(2)}
            />
            <Info
              label="Power Assistance"
              value={engineRun.playerDNA.powerAssistanceScore.toFixed(2)}
            />
            <Info
              label="Control"
              value={engineRun.playerDNA.controlScore.toFixed(2)}
            />
            <Info
              label="Comfort"
              value={engineRun.playerDNA.comfortScore.toFixed(2)}
            />
            <Info
              label="Spin"
              value={engineRun.playerDNA.spinScore.toFixed(2)}
            />
          </div>
        </s-section>
      )}
      {engineRun && engineRun.recommendations.length > 0 && (
        <s-section heading="Recommendations">
          <div style={{ display: "grid", gap: "16px" }}>
            {engineRun.recommendations.map((recommendation) => (
              <div
                key={recommendation.id}
                style={{
                  border: "1px solid #e3e3e3",
                  borderRadius: "12px",
                  padding: "18px",
                }}
              >
                <div
                  style={{
                    fontSize: "16px",
                    fontWeight: 700,
                    marginBottom: "16px",
                  }}
                >
                  #{recommendation.rank}{" "}
                  {recommendation.recommendationType.replaceAll("_", " ")}
                </div>

                <div style={gridStyle}>
                  <Info
                    label="Mould"
                    value={recommendation.mould || "—"}
                  />
                  <Info
                    label="Surface"
                    value={recommendation.surface}
                  />
                  <Info
                    label="Foam"
                    value={recommendation.foam}
                  />
                  <Info
                    label="Internal Technology"
                    value={recommendation.internalTechnology}
                  />
                  <Info
                    label="Texture"
                    value={recommendation.texture}
                  />
                  <Info
                    label="Holes"
                    value={String(recommendation.holes)}
                  />
                  <Info
                    label="Weight"
                    value={recommendation.weight}
                  />
                  <Info
                    label="Balance"
                    value={recommendation.balance || "—"}
                  />
                  <Info
                    label="Handle"
                    value={recommendation.handle || "—"}
                  />
                  <Info
                    label="Final Score"
                    value={String(recommendation.finalScore)}
                  />
                </div>

                {recommendation.reasoning && (
                  <div
                    style={{
                      marginTop: "16px",
                      paddingTop: "16px",
                      borderTop: "1px solid #e3e3e3",
                      lineHeight: 1.6,
                    }}
                  >
                    {recommendation.reasoning}
                  </div>
                )}
              </div>
            ))}
          </div>
        </s-section>
      )}
      <s-section heading="Test History">
        <div
          style={{
            border: "1px solid #e3e3e3",
            borderRadius: "12px",
            overflow: "hidden",
          }}
        >
          {testHistory.map((historyTest, index) => (
            <div
              key={historyTest.id}
              style={{
                padding: "16px",
                borderTop:
                  index === 0 ? "none" : "1px solid #e3e3e3",
                display: "grid",
                gridTemplateColumns:
                  "minmax(160px, 1.5fr) repeat(4, minmax(110px, 1fr))",
                gap: "16px",
                alignItems: "center",
              }}
            >
              <div>
                <div style={{ fontWeight: 700 }}>
                  {index === 0 ? "Latest DNA Test" : `DNA Test ${testHistory.length - index}`}
                </div>
                <div
                  style={{
                    fontSize: "12px",
                    color: "#6d7175",
                    marginTop: "4px",
                  }}
                >
                  {historyTest.submittedAt
                    ? new Date(historyTest.submittedAt).toLocaleString()
                    : new Date(historyTest.createdAt).toLocaleString()}
                </div>
              </div>

              <Info
                label="Status"
                value={historyTest.status.replaceAll("_", " ")}
              />

              <Info
                label="Answers"
                value={`${historyTest.responseCount} / 48`}
              />

              <Info
                label="Questionnaire"
                value={historyTest.questionnaireVersion}
              />

              <Info
                label="Engine"
                value={
                  historyTest.engineVersion
                    ? `v${historyTest.engineVersion}`
                    : "—"
                }
              />
            </div>
          ))}

          {testHistory.length === 0 && (
            <div style={{ padding: "20px" }}>
              No DNA test history found.
            </div>
          )}
        </div>
      </s-section>

      <s-section heading="Questionnaire Answers">
        <div
          style={{
            border: "1px solid #e3e3e3",
            borderRadius: "12px",
            overflow: "hidden",
          }}
        >
          {answers.map((answer, index) => (
            <div
              key={answer.id}
              style={{
                padding: "16px",
                borderTop:
                  index === 0 ? "none" : "1px solid #e3e3e3",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "20px",
                  alignItems: "flex-start",
                }}
              >
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontSize: "12px",
                      color: "#6d7175",
                      marginBottom: "6px",
                    }}
                  >
                    {answer.id} · {answer.section}
                  </div>

                  <div
                    style={{
                      fontSize: "14px",
                      lineHeight: 1.5,
                    }}
                  >
                    {answer.statement}
                  </div>
                </div>

                <div
                  style={{
                    minWidth: "150px",
                    textAlign: "right",
                  }}
                >
                  <div style={{ fontWeight: 700 }}>
                    {answer.label}
                  </div>

                  <div
                    style={{
                      fontSize: "12px",
                      color: "#6d7175",
                      marginTop: "4px",
                    }}
                  >
                    {answer.value === null
                      ? "—"
                      : answer.value > 0
                        ? `+${answer.value}`
                        : answer.value}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </s-section>
      </s-page>

      <div className="dna-print-report">
        <div
          style={{
            borderBottom: "2px solid #111",
            paddingBottom: "12px",
            marginBottom: "18px",
          }}
        >
          <div
            style={{
              fontSize: "22pt",
              fontWeight: 800,
              letterSpacing: "0.04em",
            }}
          >
            FLO DNA TEST REPORT
          </div>

          <div style={{ marginTop: "4px", color: "#555" }}>
            Internal analysis report
          </div>
        </div>

        <section className="dna-print-section">
          <h2 style={printHeadingStyle}>Player & Test</h2>

          <table style={printTableStyle}>
            <tbody>
              <PrintRow
                label="Player"
                value={`${player.firstName} ${player.lastName}`}
              />
              <PrintRow label="Email" value={player.email} />
              <PrintRow label="Country" value={player.country || "—"} />
              <PrintRow
                label="Submitted"
                value={
                  test?.submittedAt
                    ? new Date(test.submittedAt).toLocaleString()
                    : "Not submitted"
                }
              />
              <PrintRow
                label="Status"
                value={test?.status?.replaceAll("_", " ") || "—"}
              />
              <PrintRow
                label="Questionnaire"
                value={test?.questionnaireVersion || "—"}
              />
              <PrintRow
                label="Preferred Shape"
                value={
                  test
                    ? test.preferredShapes.length > 0
                      ? test.preferredShapes
                          .map((shape) =>
                            shape === "TEARDROP"
                              ? "Teardrop"
                              : shape.charAt(0) +
                                shape.slice(1).toLowerCase(),
                          )
                          .join(", ")
                      : "No Preference"
                    : "—"
                }
              />
              <PrintRow
                label="Engine"
                value={
                  engineRun
                    ? `v${engineRun.engineVersion}`
                    : "—"
                }
              />
            </tbody>
          </table>
        </section>

        {engineRun?.playerDNA && (
          <section className="dna-print-section">
            <h2 style={printHeadingStyle}>Player DNA</h2>

            <table style={printTableStyle}>
              <thead>
                <tr>
                  <th style={printThStyle}>Dimension</th>
                  <th style={printThStyle}>Score</th>
                  <th style={printThStyle}>Confidence</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Rebound", engineRun.playerDNA.reboundScore, engineRun.playerDNA.reboundConfidence],
                  ["Face Stiffness", engineRun.playerDNA.faceStiffnessScore, engineRun.playerDNA.faceStiffnessConfidence],
                  ["Foam Firmness", engineRun.playerDNA.foamFirmnessScore, engineRun.playerDNA.foamFirmnessConfidence],
                  ["Forgiveness", engineRun.playerDNA.forgivenessScore, engineRun.playerDNA.forgivenessConfidence],
                  ["Manoeuvrability", engineRun.playerDNA.manoeuvrabilityScore, engineRun.playerDNA.manoeuvrabilityConfidence],
                  ["Stability", engineRun.playerDNA.stabilityScore, engineRun.playerDNA.stabilityConfidence],
                  ["Power Assistance", engineRun.playerDNA.powerAssistanceScore, engineRun.playerDNA.powerAssistanceConfidence],
                  ["Control", engineRun.playerDNA.controlScore, engineRun.playerDNA.controlConfidence],
                  ["Comfort", engineRun.playerDNA.comfortScore, engineRun.playerDNA.comfortConfidence],
                  ["Spin", engineRun.playerDNA.spinScore, engineRun.playerDNA.spinConfidence],
                ].map(([label, score, confidence]) => (
                  <tr key={String(label)}>
                    <td style={printTdStyle}>{label}</td>
                    <td style={printTdStyle}>
                      {Number(score).toFixed(2)}
                    </td>
                    <td style={printTdStyle}>
                      {Number(confidence).toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {engineRun && engineRun.recommendations.length > 0 && (
          <section className="dna-print-section">
            <h2 style={printHeadingStyle}>Recommendations</h2>

            {engineRun.recommendations.map((recommendation) => (
              <div
                key={recommendation.id}
                className="dna-print-recommendation"
                style={{
                  border: "1px solid #bbb",
                  padding: "10px",
                  marginBottom: "10px",
                }}
              >
                <div
                  style={{
                    fontWeight: 800,
                    marginBottom: "8px",
                  }}
                >
                  #{recommendation.rank}{" "}
                  {recommendation.recommendationType.replaceAll("_", " ")}
                </div>

                <table style={printTableStyle}>
                  <tbody>
                    <PrintRow label="Mould" value={recommendation.mould || "—"} />
                    <PrintRow label="Surface" value={recommendation.surface} />
                    <PrintRow label="Foam" value={recommendation.foam} />
                    <PrintRow
                      label="Internal Technology"
                      value={recommendation.internalTechnology}
                    />
                    <PrintRow label="Texture" value={recommendation.texture} />
                    <PrintRow
                      label="Holes"
                      value={String(recommendation.holes)}
                    />
                    <PrintRow label="Weight" value={recommendation.weight} />
                    <PrintRow
                      label="Balance"
                      value={recommendation.balance || "—"}
                    />
                    <PrintRow
                      label="Handle"
                      value={recommendation.handle || "—"}
                    />
                    <PrintRow
                      label="Equipment Match"
                      value={recommendation.equipmentMatchScore.toFixed(2)}
                    />
                    <PrintRow
                      label="Final Score"
                      value={recommendation.finalScore.toFixed(2)}
                    />
                  </tbody>
                </table>

                {recommendation.reasoning && (
                  <div style={{ marginTop: "8px" }}>
                    <strong>Reasoning:</strong>{" "}
                    {recommendation.reasoning}
                  </div>
                )}
              </div>
            ))}
          </section>
        )}

        <section className="dna-print-section">
          <h2 style={printHeadingStyle}>Questionnaire Answers</h2>

          <table
            className="dna-print-answers"
            style={printTableStyle}
          >
            <thead>
              <tr>
                <th style={printThStyle}>#</th>
                <th style={printThStyle}>Section</th>
                <th style={printThStyle}>Statement</th>
                <th style={printThStyle}>Answer</th>
                <th style={printThStyle}>Value</th>
              </tr>
            </thead>

            <tbody>
              {answers.map((answer) => (
                <tr key={answer.id}>
                  <td style={printTdStyle}>{answer.id}</td>
                  <td style={printTdStyle}>{answer.section}</td>
                  <td style={printTdStyle}>{answer.statement}</td>
                  <td style={printTdStyle}>{answer.label}</td>
                  <td style={printTdStyle}>
                    {answer.value === null
                      ? "—"
                      : answer.value > 0
                        ? `+${answer.value}`
                        : String(answer.value)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <div
          style={{
            borderTop: "1px solid #aaa",
            marginTop: "20px",
            paddingTop: "8px",
            fontSize: "8pt",
            color: "#666",
          }}
        >
          FLO DNA · Questionnaire {test?.questionnaireVersion || "—"} ·
          Engine {engineRun ? ` ${engineRun.engineVersion}` : " —"}
        </div>
      </div>
    </>
  );
}

function PrintRow({
  label,
  value,
}: {
  label: string;
  value: string | null;
}) {
  return (
    <tr>
      <td
        style={{
          ...printTdStyle,
          width: "32%",
          fontWeight: 700,
        }}
      >
        {label}
      </td>
      <td style={printTdStyle}>{value || "—"}</td>
    </tr>
  );
}

const printHeadingStyle = {
  margin: "0 0 8px",
  fontSize: "13pt",
  fontWeight: 800,
  borderBottom: "1px solid #111",
  paddingBottom: "4px",
};

const printTableStyle = {
  width: "100%",
  borderCollapse: "collapse" as const,
};

const printThStyle = {
  border: "1px solid #aaa",
  padding: "5px",
  textAlign: "left" as const,
  fontSize: "8pt",
  background: "#eee",
};

const printTdStyle = {
  border: "1px solid #bbb",
  padding: "5px",
  verticalAlign: "top" as const,
};

function Info({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <div
        style={{
          color: "#6d7175",
          fontSize: "12px",
          marginBottom: "4px",
        }}
      >
        {label}
      </div>
      <div style={{ fontWeight: 600 }}>{value}</div>
    </div>
  );
}

const gridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: "18px",
};
