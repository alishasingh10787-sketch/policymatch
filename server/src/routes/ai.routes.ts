import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";

import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { HttpError } from "../middleware/error.js";
import { aiExplain } from "../services/matchAi.js";

const bodySchema = z.object({
  policyId: z.string().min(1),
});

export const aiRouter = Router();

const limiter = rateLimit({
  windowMs: 60_000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

aiRouter.post("/explain", requireAuth, limiter, async (req, res, next) => {
  try {
    const body = bodySchema.parse(req.body);
    const policy = await prisma.policy.findUnique({ where: { id: body.policyId } });
    if (!policy || !policy.isActive) {
      throw new HttpError(404, "Policy not found");
    }

    const profile = await prisma.userProfile.findUnique({
      where: { userId: req.user!.userId },
    });

    const explanation = await aiExplain(policy, profile, req.user!.userId);
    if (!explanation) {
      res.json({
        aiUsed: false,
        explanation: `${policy.name}: ${policy.summary}\n\nEligibility: ${policy.eligibilityText}\n\nBenefits: ${policy.benefits}`,
      });
      return;
    }

    res.json({ aiUsed: true, explanation });
  } catch (error) {
    next(error);
  }
});
