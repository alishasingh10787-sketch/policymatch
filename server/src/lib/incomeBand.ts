import type { IncomeBand } from "@prisma/client";

import type { IncomeBandValue } from "../types.js";

/** API / design-system band → Prisma enum */
export function apiToIncomeBand(band: IncomeBandValue): IncomeBand {
  switch (band) {
    case "below_3l":
      return "below_3l";
    case "3l_6l":
      return "three_to_six_l";
    case "6l_12l":
      return "six_to_twelve_l";
    case "above_12l":
      return "above_12l";
  }
}

/** Prisma enum → API band string */
export function incomeBandToApi(band: IncomeBand): IncomeBandValue {
  switch (band) {
    case "below_3l":
      return "below_3l";
    case "three_to_six_l":
      return "3l_6l";
    case "six_to_twelve_l":
      return "6l_12l";
    case "above_12l":
      return "above_12l";
  }
}
