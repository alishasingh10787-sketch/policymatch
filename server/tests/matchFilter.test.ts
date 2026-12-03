import assert from "node:assert/strict";
import type { Policy, UserProfile } from "@prisma/client";
import { test } from "vitest";

import { filterPolicies } from "../src/services/matchFilter.js";

function basePolicy(overrides: Partial<Policy> = {}): Policy {
  return {
    id: "p1",
    agencyId: "a1",
    type: "insurance",
    name: "Demo Health",
    summary: "Demo",
    benefits: "Cover",
    eligibilityText: "Ages 18-65",
    tags: ["health"],
    region: "All India",
    minAge: 18,
    maxAge: 65,
    minIncome: null,
    maxIncome: null,
    premiumMin: 5000,
    premiumMax: 15000,
    coverageAmount: 500000,
    documentsRequired: null,
    officialUrl: null,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

function baseProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    userId: "u1",
    age: 30,
    city: "Pune",
    state: "Maharashtra",
    incomeBand: "three_to_six_l",
    goals: ["health"],
    preferredTypes: "both",
    budgetMax: 20000,
    priorities: [],
    updatedAt: new Date(),
    ...overrides,
  };
}

test("age out of range excluded", () => {
  const policies = [basePolicy({ id: "old", minAge: 40, maxAge: 60 })];
  const result = filterPolicies(policies, baseProfile({ age: 30 }), "both");
  assert.equal(result.length, 0);
});

test("All India included for any state", () => {
  const policies = [basePolicy({ region: "All India" })];
  const result = filterPolicies(
    policies,
    baseProfile({ state: "Karnataka" }),
    "both",
  );
  assert.equal(result.length, 1);
});

test("budget excludes premiumMin greater than budgetMax", () => {
  const policies = [basePolicy({ premiumMin: 25000 })];
  const result = filterPolicies(
    policies,
    baseProfile({ budgetMax: 10000 }),
    "insurance",
  );
  assert.equal(result.length, 0);
});

test("inactive excluded", () => {
  const policies = [basePolicy({ isActive: false })];
  const result = filterPolicies(policies, baseProfile(), "both");
  assert.equal(result.length, 0);
});
