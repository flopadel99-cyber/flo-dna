import {
  describe,
  expect,
  it,
} from "vitest";

import {
  findClosestRetailRacket,
  rankRetailRackets,
} from "./retail-matcher";

const TARGET = {
  surface: "12K Carbon",
  foam: "Soft EVA",
  internalTechnology: "FLO Core",
  texture: "3DX Spin",
  holes: 36,
  weight: "366–369 g",
};

describe("FLO retail matcher", () => {
  it("excludes rackets with insufficient confirmed specification coverage", () => {
    const matches =
      rankRetailRackets(TARGET);

    const names = matches.map(
      (match) => match.racket.name,
    );

    expect(names).not.toContain(
      "Rise 1.0",
    );

    expect(names).not.toContain(
      "Rise Sync",
    );

    expect(names).not.toContain(
      "Edge Control",
    );

    for (const match of matches) {
      expect(
        match.comparableComponents,
      ).toBeGreaterThanOrEqual(3);
    }
  });

  it("returns a deterministic closest retail match", () => {
    const first =
      findClosestRetailRacket(TARGET);

    const second =
      findClosestRetailRacket(TARGET);

    expect(first).not.toBeNull();
    expect(second).not.toBeNull();

    expect(
      first?.racket.id,
    ).toBe(
      second?.racket.id,
    );

    expect(
      first?.similarityScore,
    ).toBe(
      second?.similarityScore,
    );
  });

  it("uses preferred shape only to break an otherwise equal construction match", () => {
    const diamondMatch =
      findClosestRetailRacket(
        TARGET,
        ["Diamond"],
      );

    const roundMatch =
      findClosestRetailRacket(
        TARGET,
        ["Round"],
      );

    expect(
      diamondMatch?.racket.name,
    ).toBe("Pulse Focus");

    expect(
      roundMatch?.racket.name,
    ).toBe("Pulse Echo");

    expect(
      diamondMatch?.similarityScore,
    ).toBe(100);

    expect(
      roundMatch?.similarityScore,
    ).toBe(100);
  });

  it("preserves normal construction ranking when there is no shape preference", () => {
    const withoutPreference =
      findClosestRetailRacket(TARGET);

    const withEmptyPreference =
      findClosestRetailRacket(
        TARGET,
        [],
      );

    expect(
      withEmptyPreference?.racket.id,
    ).toBe(
      withoutPreference?.racket.id,
    );
  });

  it("recognises the confirmed Pulse Focus and Pulse Echo component fit", () => {
    const matches =
      rankRetailRackets(TARGET);

    const focus = matches.find(
      (match) =>
        match.racket.name ===
        "Pulse Focus",
    );

    const echo = matches.find(
      (match) =>
        match.racket.name ===
        "Pulse Echo",
    );

    expect(focus).toBeDefined();
    expect(echo).toBeDefined();

    expect(
      focus?.comparableComponents,
    ).toBe(4);

    expect(
      echo?.comparableComponents,
    ).toBe(4);

    expect(
      focus?.exactMatches,
    ).toBe(4);

    expect(
      echo?.exactMatches,
    ).toBe(4);

    expect(
      focus?.similarityScore,
    ).toBe(100);

    expect(
      echo?.similarityScore,
    ).toBe(100);
  });
});
