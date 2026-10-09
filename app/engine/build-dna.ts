import { getComponentOption } from "./component-dna";
import {
  DNA_DIMENSIONS,
  type BuildComponentSelection,
  type BuildDnaResult,
  type ComponentGroup,
  type DimensionEffects,
} from "./types";

const BUILD_DNA_SCALE = 3;

function scaleComponentEffect(rawEffect: number): number {
  return 100 * Math.tanh(rawEffect / BUILD_DNA_SCALE);
}

export function calculateBuildDna(
  selection: BuildComponentSelection,
): BuildDnaResult {
  const selectedComponents: readonly [
    ComponentGroup,
    string,
  ][] = [
    ["Foam", selection.foam],
    ["Face", selection.face],
    ["Internal", selection.internal],
    ["Texture", selection.texture],
    ["Holes", selection.holes],
    ["Weight", selection.weight],
  ];

  const components = selectedComponents.map(
    ([group, option]) => getComponentOption(group, option),
  );

  const rawEffects = Object.fromEntries(
    DNA_DIMENSIONS.map((dimension) => [
      dimension,
      components.reduce(
        (total, component) =>
          total + component.effects[dimension],
        0,
      ),
    ]),
  ) as DimensionEffects;

  const dna = Object.fromEntries(
    DNA_DIMENSIONS.map((dimension) => [
      dimension,
      scaleComponentEffect(rawEffects[dimension]),
    ]),
  ) as Record<(typeof DNA_DIMENSIONS)[number], number>;

  const durability = components.reduce(
    (total, component) => total + component.durability,
    0,
  );

  return {
    components: selection,
    rawEffects,
    dna,
    durability,
  };
}
