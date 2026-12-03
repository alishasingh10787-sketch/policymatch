import { Router } from "express";
import { z } from "zod";

import { prisma } from "../lib/prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { HttpError } from "../middleware/error.js";

export const shortlistRouter = Router();

shortlistRouter.use(requireAuth, requireRole("user", "admin"));

shortlistRouter.get("/", async (req, res, next) => {
  try {
    const items = await prisma.shortlist.findMany({
      where: { userId: req.user!.userId },
      include: { policy: { include: { agency: true } } },
      orderBy: { createdAt: "desc" },
    });
    res.json({ shortlist: items });
  } catch (error) {
    next(error);
  }
});

shortlistRouter.post("/", async (req, res, next) => {
  try {
    const body = z.object({ policyId: z.string().min(1) }).parse(req.body);
    const policy = await prisma.policy.findUnique({ where: { id: body.policyId } });
    if (!policy || !policy.isActive) {
      throw new HttpError(400, "Policy not found or inactive");
    }

    const item = await prisma.shortlist.upsert({
      where: {
        userId_policyId: {
          userId: req.user!.userId,
          policyId: body.policyId,
        },
      },
      create: { userId: req.user!.userId, policyId: body.policyId },
      update: {},
      include: { policy: { include: { agency: true } } },
    });

    res.status(201).json({ item });
  } catch (error) {
    next(error);
  }
});

shortlistRouter.delete("/:policyId", async (req, res, next) => {
  try {
    await prisma.shortlist.deleteMany({
      where: { userId: req.user!.userId, policyId: String(req.params.policyId) },
    });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
