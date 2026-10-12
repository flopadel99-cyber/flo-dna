import { useMemo, useState } from "react";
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
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [completionFilter, setCompletionFilter] = useState("ALL");

  const statusOptions = useMemo(
    () =>
      Array.from(
        new Set(
          players
            .map((player) => player.testStatus)
            .filter((status): status is string => Boolean(status)),
        ),
      ).sort(),
    [players],
  );

  const summary = useMemo(() => {
    const completed = players.filter(
      (player) => player.responseCount === 48,
    ).length;

    const partial = players.filter(
      (player) =>
        player.responseCount > 0 &&
        player.responseCount < 48,
    ).length;

    const notStarted = players.filter(
      (player) => player.responseCount === 0,
    ).length;

    return {
      total: players.length,
      completed,
      partial,
      notStarted,
    };
  }, [players]);

  const filteredPlayers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return players.filter((player) => {
      const fullName =
        `${player.firstName} ${player.lastName}`.toLowerCase();

      const matchesSearch =
        !query ||
        player.firstName.toLowerCase().includes(query) ||
        player.lastName.toLowerCase().includes(query) ||
        fullName.includes(query) ||
        player.email.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "ALL" ||
        player.testStatus === statusFilter;

      const completionState =
        player.responseCount === 48
          ? "COMPLETE"
          : player.responseCount > 0
            ? "PARTIAL"
            : "NOT_STARTED";

      const matchesCompletion =
        completionFilter === "ALL" ||
        completionState === completionFilter;

      return matchesSearch && matchesStatus && matchesCompletion;
    });
  }, [players, search, statusFilter, completionFilter]);

  return (
    <s-page heading="FLO DNA Admin">
      <s-section heading="Overview">
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(160px, 1fr))",
            gap: "12px",
          }}
        >
          {[
            ["Total Players", summary.total],
            ["Completed Tests", summary.completed],
            ["Partial Tests", summary.partial],
            ["Not Started", summary.notStarted],
          ].map(([label, value]) => (
            <div
              key={String(label)}
              style={{
                border: "1px solid #e3e3e3",
                borderRadius: "12px",
                padding: "18px",
                background: "white",
              }}
            >
              <div
                style={{
                  fontSize: "12px",
                  color: "#6d7175",
                  marginBottom: "6px",
                }}
              >
                {label}
              </div>

              <div
                style={{
                  fontSize: "28px",
                  fontWeight: 700,
                }}
              >
                {value}
              </div>
            </div>
          ))}
        </div>
      </s-section>

      <s-section heading="Players">
        <div
          style={{
            marginBottom: "16px",
          }}
        >
          <div
            style={{
              display: "flex",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search player by name or email..."
              aria-label="Search player by name or email"
              style={{
                flex: "1 1 320px",
                maxWidth: "520px",
                padding: "11px 14px",
                border: "1px solid #c9cccf",
                borderRadius: "8px",
                fontSize: "14px",
                outline: "none",
              }}
            />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter by DNA test status"
              style={{
                minWidth: "190px",
                padding: "11px 14px",
                border: "1px solid #c9cccf",
                borderRadius: "8px",
                fontSize: "14px",
                background: "white",
              }}
            >
              <option value="ALL">All statuses</option>

              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status.replaceAll("_", " ")}
                </option>
              ))}
            </select>

            <select
              value={completionFilter}
              onChange={(event) =>
                setCompletionFilter(event.target.value)
              }
              aria-label="Filter by completion"
              style={{
                minWidth: "190px",
                padding: "11px 14px",
                border: "1px solid #c9cccf",
                borderRadius: "8px",
                fontSize: "14px",
                background: "white",
              }}
            >
              <option value="ALL">All completion states</option>
              <option value="COMPLETE">Complete</option>
              <option value="PARTIAL">Partial</option>
              <option value="NOT_STARTED">Not Started</option>
            </select>
          </div>

          <div
            style={{
              marginTop: "8px",
              fontSize: "12px",
              color: "#6d7175",
            }}
          >
            Showing {filteredPlayers.length} of {players.length} players
          </div>
        </div>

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
              {filteredPlayers.map((player) => (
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

                  <td style={cellStyle}>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "5px 9px",
                        borderRadius: "999px",
                        background:
                          player.testStatus === "COMPLETED"
                            ? "#e3f1df"
                            : player.testStatus
                              ? "#f4f4f4"
                              : "#fff1f0",
                        fontSize: "12px",
                        fontWeight: 600,
                      }}
                    >
                      {player.testStatus
                        ? player.testStatus.replaceAll("_", " ")
                        : "NO TEST"}
                    </span>
                  </td>

                  <td style={cellStyle}>
                    <div style={{ fontWeight: 600 }}>
                      {player.responseCount} / 48
                    </div>
                    <div
                      style={{
                        marginTop: "3px",
                        fontSize: "11px",
                        color: "#6d7175",
                      }}
                    >
                      {player.responseCount === 48
                        ? "Complete"
                        : player.responseCount > 0
                          ? "Partial"
                          : "Not started"}
                    </div>
                  </td>

                  <td style={cellStyle}>
                    {player.engineVersion
                      ? `v${player.engineVersion}`
                      : "—"}
                  </td>
                </tr>
              ))}

              {filteredPlayers.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    style={{
                      padding: "32px",
                      textAlign: "center",
                    }}
                  >
                    {search.trim() ? "No players match your search." : "No DNA players found."}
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
