import { Router } from "express";
import { z } from "zod";

import { prisma } from "../lib/prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { HttpError } from "../middleware/error.js";

export const agenciesRouter = Router();

const agencySelect = {
  id: true,
  name: true,
  type: true,
  description: true,
  contactEmail: true,
  createdAt: true,
} as const;

const createSchema = z.object({
  name: z.string().trim().min(1),
  type: z.enum(["insurer", "facilitator", "department"]),
  description: z.string().trim().min(1),
  contactEmail: z.string().email(),
});

const updateMeSchema = createSchema.partial().refine(
  (body) => Object.keys(body).length > 0,
  { message: "At least one field is required" },
);

agenciesRouter.get("/", async (_req, res, next) => {
  try {
    const agencies = await prisma.agency.findMany({
      select: agencySelect,
      orderBy: { name: "asc" },
    });
    res.json({ agencies });
  } catch (error) {
    next(error);
  }
});

agenciesRouter.get(
  "/me",
  requireAuth,
  requireRole("agency"),
  async (req, res, next) => {
    try {
      const agencyId = req.user!.agencyId;
      if (!agencyId) throw new HttpError(400, "Agency account is not linked to an organization");

      const agency = await prisma.agency.findUnique({
        where: { id: agencyId },
        select: agencySelect,
      });
      if (!agency) throw new HttpError(404, "Agency not found");
      res.json({ agency });
    } catch (error) {
      next(error);
    }
  },
);

agenciesRouter.put(
  "/me",
  requireAuth,
  requireRole("agency"),
  async (req, res, next) => {
    try {
      const agencyId = req.user!.agencyId;
      if (!agencyId) throw new HttpError(400, "Agency account is not linked to an organization");

      const body = updateMeSchema.parse(req.body);
      const agency = await prisma.agency.update({
        where: { id: agencyId },
        data: {
          ...body,
          ...(body.contactEmail
            ? { contactEmail: body.contactEmail.toLowerCase() }
            : {}),
        },
        select: agencySelect,
      });
      res.json({ agency });
    } catch (error) {
      next(error);
    }
  },
);

agenciesRouter.get("/:id", async (req, res, next) => {
  try {
    const agency = await prisma.agency.findUnique({
      where: { id: String(req.params.id) },
      select: {
        ...agencySelect,
        policies: {
          where: { isActive: true },
          select: {
            id: true,
            name: true,
            type: true,
            summary: true,
            region: true,
            isActive: true,
          },
        },
      },
    });
    if (!agency) throw new HttpError(404, "Agency not found");
    res.json({ agency });
  } catch (error) {
    next(error);
  }
});

agenciesRouter.post(
  "/",
  requireAuth,
  requireRole("admin"),
  async (req, res, next) => {
    try {
      const body = createSchema.parse(req.body);
      const agency = await prisma.agency.create({
        data: {
          ...body,
          contactEmail: body.contactEmail.toLowerCase(),
        },
        select: agencySelect,
      });
      res.status(201).json({ agency });
    } catch (error) {
      next(error);
    }
  },
);
