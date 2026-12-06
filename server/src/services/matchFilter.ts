import type { Policy, PolicyType, UserProfile } from "@prisma/client";

import { bandToRange } from "../lib/income.js";
import { incomeBandToApi } from "../lib/incomeBand.js";

export type TypeFilter = "insurance" | "government" | "both";

function regionMatches(policyRegion: string, state: string): boolean {
  const region = policyRegion.trim().toLowerCase();
  if (region === "all india" || region === "pan india") return true;
  return region === state.trim().toLowerCase();
}

export function filterPolicies(
  policies: Policy[],
  profile: UserProfile,
  typeFilter: TypeFilter,
): Policy[] {
  const preferred =
    typeFilter === "both"
      ? profile.preferredTypes === "both"
        ? ("both" as const)
        : profile.preferredTypes
      : typeFilter;

  const incomeRange = bandToRange(incomeBandToApi(profile.incomeBand));

  const filtered = policies.filter((policy) => {
    if (!policy.isActive) return false;

    if (preferred !== "both" && policy.type !== preferred) return false;

    if (profile.age != null) {
      if (policy.minAge != null && profile.age < policy.minAge) return false;
      if (policy.maxAge != null && profile.age > policy.maxAge) return false;
    }

    if (policy.minIncome != null && incomeRange.max != null && incomeRange.max < policy.minIncome) {
      return false;
    }
    if (policy.maxIncome != null && incomeRange.min != null && incomeRange.min > policy.maxIncome) {
      return false;
    }

    if (!regionMatches(policy.region, profile.state)) return false;

    if (
      policy.type === "insurance" &&
      profile.budgetMax != null &&
      policy.premiumMin != null &&
      policy.premiumMin > profile.budgetMax
    ) {
      return false;
    }

    return true;
  });

  return filtered.slice(0, 20);
}

export function typeFilterFromQuery(
  value: string | undefined,
): TypeFilter {
  if (value === "insurance" || value === "government" || value === "both") {
    return value;
  }
  return "both";
}

export function isPolicyType(value: string): value is PolicyType {
  return value === "insurance" || value === "government";
}
