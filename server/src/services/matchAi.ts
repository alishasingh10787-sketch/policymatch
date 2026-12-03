import type { Policy, UserProfile } from "@prisma/client";
import { z } from "zod";

import type { RankedItem } from "../types.js";
import { generateText } from "./llm.js";

const rankedSchema = z.object({
  results: z.array(
    z.object({
      policyId: z.string(),
      fitScore: z.number().min(0).max(100),
      whyFit: z.string(),
      caveats: z.string().optional(),
      applyChecklist: z.array(z.string()).optional(),
    }),
  ),
});

function policyBrief(policy: Policy) {
  return {
    id: policy.id,
    type: policy.type,
    name: policy.name,
    summary: policy.summary,
    benefits: policy.benefits,
    eligibilityText: policy.eligibilityText,
    tags: policy.tags,
    region: policy.region,
    premiumMin: policy.premiumMin,
    premiumMax: policy.premiumMax,
    coverageAmount: policy.coverageAmount,
    documentsRequired: policy.documentsRequired,
  };
}

function extractJson(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(raw.slice(start, end + 1));
    }
    throw new Error("No JSON object in model response");
  }
}

export async function aiRank(
  policies: Policy[],
  profile: UserProfile,
  userId?: string,
): Promise<RankedItem[] | null> {
  if (policies.length === 0) return null;

  try {
    const raw = await generateText({
      userId,
      json: true,
      system:
        "You rank insurance plans and government schemes for an Indian user. Use ONLY the provided policy fields. Return JSON { results: [{ policyId, fitScore 0-100, whyFit, caveats?, applyChecklist? }] } covering every provided policyId. Do not invent benefits.",
      user: JSON.stringify({
        profile: {
          age: profile.age,
          city: profile.city,
          state: profile.state,
          incomeBand: profile.incomeBand,
          goals: profile.goals,
          budgetMax: profile.budgetMax,
          priorities: profile.priorities,
        },
        policies: policies.map(policyBrief),
      }),
    });
    if (!raw) return null;
    const parsed = rankedSchema.parse(extractJson(raw));
    const allowed = new Set(policies.map((p) => p.id));
    return parsed.results.filter((r) => allowed.has(r.policyId));
  } catch {
    return null;
  }
}

export async function aiExplain(
  policy: Policy,
  profile: UserProfile | null,
  userId?: string,
): Promise<string | null> {
  try {
    return await generateText({
      userId,
      system:
        "Explain the policy in plain Indian English using ONLY the provided fields. Mention gaps if the profile may not fit. Keep under 180 words.",
      user: JSON.stringify({
        policy: policyBrief(policy),
        profile: profile
          ? {
              age: profile.age,
              state: profile.state,
              goals: profile.goals,
              budgetMax: profile.budgetMax,
            }
          : null,
      }),
    });
  } catch {
    return null;
  }
}
