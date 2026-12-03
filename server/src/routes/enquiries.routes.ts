import { Router } from "express";
import { z } from "zod";

import { prisma } from "../lib/prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { HttpError } from "../middleware/error.js";

export const enquiriesRouter = Router();

enquiriesRouter.use(requireAuth);

enquiriesRouter.get("/", async (req, res, next) => {
  try {
    const { role, userId, agencyId } = req.user!;
    const enquiries = await prisma.enquiry.findMany({
      where:
        role === "admin"
          ? {}
          : role === "agency"
            ? { agencyId: agencyId ?? "__none__" }
            : { userId },
      include: {
        policy: true,
        agency: true,
        user: { select: { id: true, name: true, email: true } },
        payment: true,
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ enquiries });
  } catch (error) {
    next(error);
  }
});

enquiriesRouter.post("/", requireRole("user", "admin"), async (req, res, next) => {
  try {
    const body = z
      .object({
        policyId: z.string().min(1),
        message: z.string().trim().min(1).max(2000),
      })
      .parse(req.body);

    const policy = await prisma.policy.findUnique({ where: { id: body.policyId } });
    if (!policy || !policy.isActive) {
      throw new HttpError(400, "Cannot enquire on inactive or missing policy");
    }

    const enquiry = await prisma.enquiry.create({
      data: {
        userId: req.user!.userId,
        policyId: policy.id,
        agencyId: policy.agencyId,
        message: body.message,
      },
      include: { policy: true, agency: true, payment: true },
    });

    res.status(201).json({ enquiry });
  } catch (error) {
    next(error);
  }
});

enquiriesRouter.patch(
  "/:id",
  requireRole("agency", "admin"),
  async (req, res, next) => {
    try {
      const body = z
        .object({ status: z.enum(["new", "contacted", "closed"]) })
        .parse(req.body);

      const existing = await prisma.enquiry.findUnique({ where: { id: String(req.params.id) } });
      if (!existing) throw new HttpError(404, "Enquiry not found");

      if (
        req.user!.role === "agency" &&
        existing.agencyId !== req.user!.agencyId
      ) {
        throw new HttpError(403, "Forbidden");
      }

      const enquiry = await prisma.enquiry.update({
        where: { id: existing.id },
        data: { status: body.status },
        include: { policy: true, agency: true, user: true, payment: true },
      });

      res.json({ enquiry });
    } catch (error) {
      next(error);
    }
  },
);
