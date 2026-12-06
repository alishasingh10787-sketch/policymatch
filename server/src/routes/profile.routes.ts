import { Router } from "express";
import { z } from "zod";

import { apiToIncomeBand, incomeBandToApi } from "../lib/incomeBand.js";
import { prisma } from "../lib/prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { HttpError } from "../middleware/error.js";

const profileSchema = z.object({
  age: z.number().int().min(0).max(120).nullable().optional(),
  city: z.string().trim().min(1).max(120),
  state: z.string().trim().min(1).max(120),
  incomeBand: z.enum(["below_3l", "3l_6l", "6l_12l", "above_12l"]),
  goals: z.array(z.string().trim().min(1)).default([]),
  preferredTypes: z.enum(["insurance", "government", "both"]).default("both"),
  budgetMax: z.number().int().positive().nullable().optional(),
  priorities: z.array(z.string().trim().min(1)).default([]),
});

export const profileRouter = Router();

profileRouter.use(requireAuth, requireRole("user", "admin"));

profileRouter.get("/", async (req, res, next) => {
  try {
    const profile = await prisma.userProfile.findUnique({
      where: { userId: req.user!.userId },
    });
    if (!profile) {
      res.json({ profile: null });
      return;
    }
    res.json({
      profile: {
        ...profile,
        incomeBand: incomeBandToApi(profile.incomeBand),
      },
    });
  } catch (error) {
    next(error);
  }
});

profileRouter.put("/", async (req, res, next) => {
  try {
    const body = profileSchema.parse(req.body);
    const data = {
      age: body.age ?? null,
      city: body.city,
      state: body.state,
      incomeBand: apiToIncomeBand(body.incomeBand),
      goals: body.goals,
      preferredTypes: body.preferredTypes,
      budgetMax: body.budgetMax ?? null,
      priorities: body.priorities,
    };

    const profile = await prisma.userProfile.upsert({
      where: { userId: req.user!.userId },
      create: { userId: req.user!.userId, ...data },
      update: data,
    });

    res.json({
      profile: {
        ...profile,
        incomeBand: incomeBandToApi(profile.incomeBand),
      },
    });
  } catch (error) {
    next(error);
  }
});

export function requireProfile(userId: string) {
  return prisma.userProfile.findUnique({ where: { userId } }).then((profile) => {
    if (!profile) {
      throw new HttpError(400, "Complete your requirements profile before matching");
    }
    if (!profile.city || !profile.state) {
      throw new HttpError(400, "Profile is incomplete: city and state are required");
    }
    return profile;
  });
}
