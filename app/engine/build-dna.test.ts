import { describe, expect, it } from "vitest";

import { calculateBuildDna } from "./build-dna";

describe("FLO DNA Build DNA calculator", () => {
  it("matches Engine V1.1 build B0001 exactly", () => {
    const result = calculateBuildDna({
      foam: "Soft EVA",
      face: "Fibreglass",
      internal: "Standard",
      texture: "Smooth",
      holes: "1",
      weight: "345–355 g",
    });

    expect(result.rawEffects).toEqual({
      rebound: 6,
      faceStiffness: 0,
      foamFirmness: -3,
      forgiveness: -1,
      manoeuvrability: 3,
      stability: -1,
      powerAssistance: 3,
      control: -2,
      comfort: 2,
      spin: 0,
    });

    expect(result.dna.rebound).toBeCloseTo(
      96.4027580075817,
      10,
    );

    expect(result.dna.faceStiffness).toBe(0);

    expect(result.dna.foamFirmness).toBeCloseTo(
      -76.15941559557649,
      10,
    );

    expect(result.dna.forgiveness).toBeCloseTo(
      -32.15127375316344,
      10,
    );

    expect(result.dna.manoeuvrability).toBeCloseTo(
      76.15941559557649,
      10,
    );

    expect(result.dna.stability).toBeCloseTo(
      -32.15127375316344,
      10,
    );

    expect(result.dna.powerAssistance).toBeCloseTo(
      76.15941559557649,
      10,
    );

    expect(result.dna.control).toBeCloseTo(
      -58.27829453479102,
      10,
    );

    expect(result.dna.comfort).toBeCloseTo(
      58.27829453479102,
      10,
    );

    expect(result.dna.spin).toBe(0);

    expect(result.durability).toBe(-3);
  });
});
