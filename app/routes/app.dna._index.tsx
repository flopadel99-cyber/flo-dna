import type { LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";

import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);

  const players = await prisma.player.findMany({
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      country: true,
      createdAt: true,
      dnaTests: {
        orderBy: {
          createdAt: "desc",
        },
        take: 1,
        select: {
          status: true,
          questionnaireVersion: true,
          submittedAt: true,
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
      },
    },
  });

  return {
    players: players.map((player) => {
      const latestTest = player.dnaTests[0] ?? null;
      const latestEngineRun = latestTest?.engineRuns[0] ?? null;

      return {
        id: player.id,
        firstName: player.firstName,
        lastName: player.lastName,
        email: player.email,
        country: player.country,
        testStatus: latestTest?.status ?? null,
        questionnaireVersion: latestTest?.questionnaireVersion ?? null,
        responseCount: latestTest?._count.responses ?? 0,
        engineVersion: latestEngineRun?.engineVersion ?? null,
        submittedAt: latestTest?.submittedAt
          ? latestTest.submittedAt.toISOString()
          : null,
        createdAt: player.createdAt.toISOString(),
      };
    }),
  };
};

export default function DNAAdmin() {
  const { players } = useLoaderData<typeof loader>();

  return (
    <s-page heading="FLO DNA Admin">
      <s-section heading="Players">
        <div
          style={{
            overflowX: "auto",
            border: "1px solid #e3e3e3",
            borderRadius: "12px",
          }}
        >
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "14px",
            }}
          >
            <thead>
              <tr style={{ background: "#f7f7f7", textAlign: "left" }}>
                <th style={headerStyle}>Player</th>
                <th style={headerStyle}>Email</th>
                <th style={headerStyle}>Country</th>
                <th style={headerStyle}>Test Date</th>
                <th style={headerStyle}>Status</th>
                <th style={headerStyle}>Answers</th>
                <th style={headerStyle}>Engine</th>
              </tr>
            </thead>

            <tbody>
              {players.map((player) => (
                <tr key={player.id} style={{ borderTop: "1px solid #e3e3e3" }}>
                  <td style={cellStyle}>
                    <s-link href={`/app/dna/${player.id}`}>
                      {player.firstName} {player.lastName}
                    </s-link>
                  </td>

                  <td style={cellStyle}>{player.email}</td>

                  <td style={cellStyle}>{player.country || "—"}</td>

                  <td style={cellStyle}>
                    {player.submittedAt
                      ? new Date(player.submittedAt).toLocaleDateString()
                      : "Not submitted"}
                  </td>

                  <td style={cellStyle}>{player.testStatus || "No test"}</td>

                  <td style={cellStyle}>{player.responseCount}</td>

                  <td style={cellStyle}>
                    {player.engineVersion
                      ? `v${player.engineVersion}`
                      : "—"}
                  </td>
                </tr>
              ))}

              {players.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    style={{
                      padding: "32px",
                      textAlign: "center",
                    }}
                  >
                    No DNA players found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </s-section>
    </s-page>
  );
}

const headerStyle = {
  padding: "14px 16px",
  fontWeight: 600,
  whiteSpace: "nowrap" as const,
};

const cellStyle = {
  padding: "14px 16px",
  whiteSpace: "nowrap" as const,
};
