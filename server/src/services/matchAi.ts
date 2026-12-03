import type { Policy, UserProfile } from "@prisma/client";
import OpenAI from "openai";
import { z } from "zod";

import { env } from "../config/env.js";
import type { RankedItem } from "../types.js";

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

function client(): OpenAI | null {
  if (!env.openaiApiKey) return null;
  return new OpenAI({ apiKey: env.openaiApiKey });
}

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

export async function aiRank(
  policies: Policy[],
  profile: UserProfile,
): Promise<RankedItem[] | null> {
  const openai = client();
  if (!openai || policies.length === 0) return null;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You rank insurance plans and government schemes for an Indian user. Use ONLY the provided policy fields. Return JSON { results: [{ policyId, fitScore 0-100, whyFit, caveats?, applyChecklist? }] } covering every provided policyId. Do not invent benefits.",
        },
        {
          role: "user",
          content: JSON.stringify({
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
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content;
    if (!raw) return null;
    const parsed = rankedSchema.parse(JSON.parse(raw));
    const allowed = new Set(policies.map((p) => p.id));
    return parsed.results.filter((r) => allowed.has(r.policyId));
  } catch {
    return null;
  }
}

export async function aiExplain(
  policy: Policy,
  profile: UserProfile | null,
): Promise<string | null> {
  const openai = client();
  if (!openai) return null;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "Explain the policy in plain Indian English using ONLY the provided fields. Mention gaps if the profile may not fit. Keep under 180 words.",
        },
        {
          role: "user",
          content: JSON.stringify({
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
        },
      ],
    });

    return completion.choices[0]?.message?.content?.trim() ?? null;
  } catch {
    return null;
  }
}
