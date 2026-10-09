import {
  RESPONSE_LABELS,
  RESPONSE_VALUES,
  type ResponseValue,
} from "./types";

export const RESPONSE_OPTIONS = RESPONSE_VALUES.map((value) => ({
  value,
  label: RESPONSE_LABELS[String(value) as keyof typeof RESPONSE_LABELS],
}));

export function isResponseValue(value: unknown): value is ResponseValue {
  return (
    typeof value === "number" &&
    RESPONSE_VALUES.some((allowedValue) => allowedValue === value)
  );
}

export function assertResponseValue(value: unknown): ResponseValue {
  if (!isResponseValue(value)) {
    throw new Error(`Invalid FLO DNA response value: ${String(value)}`);
  }

  return value;
}
