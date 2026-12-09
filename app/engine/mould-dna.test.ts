import { describe, expect, it } from "vitest";

import {
  getMouldDnaProfile,
  MOULD_DNA_V1_0,
} from "./mould-dna";
import { ENGINE_VERSIONS } from "./versions";

describe("FLO Mould DNA V1.0", () => {
  it("contains exactly the 20 canonical moulds", () => {
    expect(MOULD_DNA_V1_0).toHaveLength(20);

    expect(
      new Set(
        MOULD_DNA_V1_0.map((mould) => mould.name),
      ).size,
    ).toBe(20);
  });

  it("contains the locked canonical names", () => {
    expect(
      MOULD_DNA_V1_0.map((mould) => mould.name).sort(),
    ).toEqual(
      [
        "3 EYE",
        "Assassin",
        "Assassin 2",
        "Bull Assassin",
        "Carboro",
        "DIVA",
        "Diamond",
        "ESBAN",
        "FLO Airo",
        "FLO Diamond",
        "FLO Round",
        "Fusion",
        "Hybrid",
        "Inferno",
        "Renegade",
        "Round",
        "Spectrum",
        "Strike",
        "V400",
        "Winner",
      ].sort(),
    );
  });

  it("preserves fully recorded Assassin evidence", () => {
    const assassin =
      getMouldDnaProfile("Assassin");

    expect(assassin).toBeDefined();

    expect(assassin?.entered).toEqual({
      ground: 8,
      lob: 6,
      volley: 12,
      corner: 4,
      overhead: 4,
    });

    expect(assassin?.fullScore).toBe(3.69);
  });

  it("preserves known FLO Lab score values", () => {
    expect(
      getMouldDnaProfile("FLO Airo")?.fullScore,
    ).toBe(4.5);

    expect(
      getMouldDnaProfile("Strike")?.commonScore,
    ).toBe(4.5);

    expect(
      getMouldDnaProfile("V400")?.fullScore,
    ).toBe(2.53);
  });

  it("supports case-insensitive lookup", () => {
    expect(
      getMouldDnaProfile("esban")?.name,
    ).toBe("ESBAN");
  });

  it("marks the mould model as version 1.0", () => {
    expect(ENGINE_VERSIONS.mouldDna).toBe("1.0");
  });
});
