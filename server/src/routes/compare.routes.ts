import { Router } from "express";
import { z } from "zod";

import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { HttpError } from "../middleware/error.js";

const bodySchema = z.object({
  policyIds: z.array(z.string().min(1)).min(2).max(3),
});

export const compareRouter = Router();

compareRouter.post("/", requireAuth, async (req, res, next) => {
  try {
    const body = bodySchema.parse(req.body);
    const policies = await prisma.policy.findMany({
      where: { id: { in: body.policyIds }, isActive: true },
      include: { agency: true },
    });

    if (policies.length !== body.policyIds.length) {
      throw new HttpError(400, "One or more policies were not found or are inactive");
    }

    const order = new Map(body.policyIds.map((id, i) => [id, i]));
    policies.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));

    res.json({ policies });
  } catch (error) {
    next(error);
  }
});
