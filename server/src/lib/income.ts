import type { IncomeBandValue } from "../types.js";

export interface IncomeRange {
  min: number | null;
  max: number | null;
}

const ranges: Record<IncomeBandValue, IncomeRange> = {
  below_3l: { min: 0, max: 300_000 },
  "3l_6l": { min: 300_000, max: 600_000 },
  "6l_12l": { min: 600_000, max: 1_200_000 },
  above_12l: { min: 1_200_000, max: null },
};

export function bandToRange(band: IncomeBandValue): IncomeRange {
  return ranges[band];
}
