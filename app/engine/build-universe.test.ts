import { describe, expect, it } from "vitest";

import { generateBuildUniverse } from "./build-universe";

describe("FLO DNA build universe", () => {
  it("generates exactly 5,040 unique builds", () => {
    const builds = generateBuildUniverse();

    expect(builds).toHaveLength(5040);

    expect(new Set(builds.map((build) => build.buildId)).size)
      .toBe(5040);

    expect(
      new Set(
        builds.map((build) =>
          [
            build.components.foam,
            build.components.face,
            build.components.internal,
            build.components.texture,
            build.components.holes,
            build.components.weight,
          ].join("|"),
        ),
      ).size,
    ).toBe(5040);
  });

  it("starts with the verified B0001 build", () => {
    const [firstBuild] = generateBuildUniverse();

    expect(firstBuild.buildId).toBe("B0001");

    expect(firstBuild.components).toEqual({
      foam: "Soft EVA",
      face: "Fibreglass",
      internal: "Standard",
      texture: "Smooth",
      holes: "1",
      weight: "345–355 g",
    });
  });

  it("ends at B5040", () => {
    const builds = generateBuildUniverse();

    expect(builds.at(-1)?.buildId).toBe("B5040");
  });
});
