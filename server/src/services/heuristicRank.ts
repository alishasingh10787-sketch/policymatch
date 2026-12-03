import type { Policy, UserProfile } from "@prisma/client";

import type { RankedItem } from "../types.js";

function goalOverlap(policy: Policy, goals: string[]): number {
  if (goals.length === 0) return 0;
  const tags = new Set(policy.tags.map((t) => t.toLowerCase()));
  let hits = 0;
  for (const goal of goals) {
    if (tags.has(goal.toLowerCase())) hits += 1;
  }
  return hits / goals.length;
}

export function heuristicRank(
  policies: Policy[],
  profile: UserProfile,
): RankedItem[] {
  const ranked = policies.map((policy) => {
    let score = 55;
    const overlap = goalOverlap(policy, profile.goals);
    score += Math.round(overlap * 30);

    if (
      policy.type === "insurance" &&
      profile.budgetMax != null &&
      policy.premiumMax != null &&
      policy.premiumMax <= profile.budgetMax
    ) {
      score += 10;
    }

    if (profile.priorities.length > 0) {
      const hay = `${policy.summary} ${policy.benefits}`.toLowerCase();
      const hits = profile.priorities.filter((p) =>
        hay.includes(p.toLowerCase()),
      ).length;
      score += Math.min(10, hits * 3);
    }

    score = Math.max(0, Math.min(100, score));

    const whyFit =
      overlap > 0
        ? `Matches ${Math.round(overlap * 100)}% of your goals based on tags and eligibility filters.`
        : `Fits your region and eligibility filters for ${policy.type === "insurance" ? "an insurance plan" : "a government scheme"}.`;

    const item: RankedItem = {
      policyId: policy.id,
      fitScore: score,
      whyFit,
    };

    if (policy.type === "insurance" && policy.premiumMin != null) {
      item.caveats = `Check waiting periods and exclusions; indicative premium from ₹${policy.premiumMin.toLocaleString("en-IN")}.`;
    }

    if (policy.type === "government") {
      item.applyChecklist = policy.documentsRequired
        ? policy.documentsRequired.split(",").map((d) => d.trim()).filter(Boolean)
        : ["Valid ID proof", "Address proof", "Check official eligibility"];
    }

    return item;
  });

  return ranked.sort((a, b) => b.fitScore - a.fitScore);
}
