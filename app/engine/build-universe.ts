import { calculateBuildDna } from "./build-dna";
import { getComponentOptions } from "./component-dna";
import type {
  BuildComponentSelection,
  BuildUniverseEntry,
} from "./types";

function createBuildId(index: number): string {
  return `B${String(index).padStart(4, "0")}`;
}

export function generateBuildUniverse(): BuildUniverseEntry[] {
  const foams = getComponentOptions("Foam");
  const faces = getComponentOptions("Face");
  const internals = getComponentOptions("Internal");
  const textures = getComponentOptions("Texture");
  const holes = getComponentOptions("Holes");
  const weights = getComponentOptions("Weight");

  const builds: BuildUniverseEntry[] = [];

  let buildNumber = 1;

  for (const foam of foams) {
    for (const face of faces) {
      for (const internal of internals) {
        for (const texture of textures) {
          for (const holeOption of holes) {
            for (const weight of weights) {
              const selection: BuildComponentSelection = {
                foam: foam.option,
                face: face.option,
                internal: internal.option,
                texture: texture.option,
                holes: holeOption.option,
                weight: weight.option,
              };

              const buildDna = calculateBuildDna(selection);

              builds.push({
                buildId: createBuildId(buildNumber),
                ...buildDna,
              });

              buildNumber += 1;
            }
          }
        }
      }
    }
  }

  return builds;
}
