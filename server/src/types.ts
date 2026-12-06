export type RoleValue = "user" | "agency" | "admin";

export type IncomeBandValue =
  | "below_3l"
  | "3l_6l"
  | "6l_12l"
  | "above_12l";

export type PreferredTypesValue = "insurance" | "government" | "both";

export interface AuthTokenPayload {
  userId: string;
  role: RoleValue;
}

export interface AuthUser extends AuthTokenPayload {
  agencyId: string | null;
}

export interface RankedItem {
  policyId: string;
  fitScore: number;
  whyFit: string;
  caveats?: string;
  applyChecklist?: string[];
}
