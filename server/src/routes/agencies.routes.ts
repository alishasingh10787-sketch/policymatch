import { Router } from "express";
import { z } from "zod";

import { prisma } from "../lib/prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { HttpError } from "../middleware/error.js";

export const agenciesRouter = Router();

agenciesRouter.get("/", async (_req, res, next) => {
  try {
    const agencies = await prisma.agency.findMany({ orderBy: { name: "asc" } });
    res.json({ agencies });
  } catch (error) {
    next(error);
  }
});

agenciesRouter.get("/:id", async (req, res, next) => {
  try {
    const agency = await prisma.agency.findUnique({
      where: { id: String(req.params.id) },
      include: { policies: { where: { isActive: true } } },
    });
    if (!agency) throw new HttpError(404, "Agency not found");
    res.json({ agency });
  } catch (error) {
    next(error);
  }
});

const createSchema = z.object({
  name: z.string().trim().min(1),
  type: z.enum(["insurer", "facilitator", "department"]),
  description: z.string().trim().min(1),
  contactEmail: z.string().email(),
});

agenciesRouter.post(
  "/",
  requireAuth,
  requireRole("admin"),
  async (req, res, next) => {
    try {
      const body = createSchema.parse(req.body);
      const agency = await prisma.agency.create({ data: body });
      res.status(201).json({ agency });
    } catch (error) {
      next(error);
    }
  },
);
