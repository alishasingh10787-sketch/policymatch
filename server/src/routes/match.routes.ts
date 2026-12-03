import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";

import { prisma } from "../lib/prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { heuristicRank } from "../services/heuristicRank.js";
import { aiRank } from "../services/matchAi.js";
import { filterPolicies, typeFilterFromQuery } from "../services/matchFilter.js";
import { requireProfile } from "./profile.routes.js";

const bodySchema = z.object({
  type: z.enum(["insurance", "government", "both"]).optional(),
});

export const matchRouter = Router();

const limiter = rateLimit({
  windowMs: 60_000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
});

matchRouter.post(
  "/",
  requireAuth,
  requireRole("user", "admin"),
  limiter,
  async (req, res, next) => {
    try {
      const body = bodySchema.parse(req.body ?? {});
      const profile = await requireProfile(req.user!.userId);
      const typeFilter = typeFilterFromQuery(body.type ?? profile.preferredTypes);

      const policies = await prisma.policy.findMany({
        where: { isActive: true },
        include: { agency: true },
      });

      const candidates = filterPolicies(policies, profile, typeFilter);
      const ai = await aiRank(candidates, profile, req.user!.userId);
      const ranked = ai ?? heuristicRank(candidates, profile);
      const byId = new Map(candidates.map((p) => [p.id, p]));

      const results = ranked
        .map((item) => {
          const policy = byId.get(item.policyId);
          if (!policy) return null;
          return { ...item, policy };
        })
        .filter(Boolean);

      res.json({ results, aiUsed: Boolean(ai) });
    } catch (error) {
      next(error);
    }
  },
);
