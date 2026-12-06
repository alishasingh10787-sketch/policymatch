import { Router } from "express";
import { z } from "zod";

import { prisma } from "../lib/prisma.js";
import { optionalAuth, requireAuth, requireRole } from "../middleware/auth.js";
import { HttpError } from "../middleware/error.js";

const upsertSchema = z.object({
  type: z.enum(["insurance", "government"]),
  name: z.string().trim().min(1).max(200),
  summary: z.string().trim().min(1),
  benefits: z.string().trim().min(1),
  eligibilityText: z.string().trim().min(1),
  tags: z.array(z.string()).optional(),
  region: z.string().trim().min(1),
  minAge: z.number().int().nullable().optional(),
  maxAge: z.number().int().nullable().optional(),
  minIncome: z.number().int().nullable().optional(),
  maxIncome: z.number().int().nullable().optional(),
  premiumMin: z.number().int().nullable().optional(),
  premiumMax: z.number().int().nullable().optional(),
  coverageAmount: z.number().int().nullable().optional(),
  documentsRequired: z.string().nullable().optional(),
  officialUrl: z.string().url().nullable().optional().or(z.literal("")),
  isActive: z.boolean().optional(),
  agencyId: z.string().optional(),
});

export const policiesRouter = Router();

policiesRouter.get("/", optionalAuth, async (req, res, next) => {
  try {
    const type = typeof req.query.type === "string" ? req.query.type : undefined;
    const search = typeof req.query.search === "string" ? req.query.search : undefined;
    const region = typeof req.query.region === "string" ? req.query.region : undefined;
    const tag = typeof req.query.tag === "string" ? req.query.tag : undefined;
    const wantInactive = req.query.includeInactive === "1";
    const canSeeInactive =
      wantInactive &&
      (req.user?.role === "admin" || req.user?.role === "agency");

    const agencyScoped =
      req.user?.role === "agency" && req.user.agencyId
        ? { agencyId: req.user.agencyId }
        : {};

    const policies = await prisma.policy.findMany({
      where: {
        ...(canSeeInactive ? {} : { isActive: true }),
        ...agencyScoped,
        ...(type === "insurance" || type === "government" ? { type } : {}),
        ...(region ? { region: { contains: region, mode: "insensitive" } } : {}),
        ...(tag ? { tags: { has: tag } } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { summary: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      // Agency dashboard already knows the org — skip join; catalog still needs it.
      ...(req.user?.role === "agency"
        ? {}
        : { include: { agency: true as const } }),
      orderBy: { updatedAt: "desc" },
    });

    res.json({ policies });
  } catch (error) {
    next(error);
  }
});

policiesRouter.get("/:id", async (req, res, next) => {
  try {
    const policy = await prisma.policy.findUnique({
      where: { id: String(req.params.id) },
      include: { agency: true },
    });
    if (!policy) throw new HttpError(404, "Policy not found");
    res.json({ policy });
  } catch (error) {
    next(error);
  }
});

policiesRouter.post(
  "/",
  requireAuth,
  requireRole("agency", "admin"),
  async (req, res, next) => {
    try {
      const body = upsertSchema.parse(req.body);
      const agencyId =
        req.user!.role === "admin"
          ? body.agencyId ?? req.user!.agencyId
          : req.user!.agencyId;

      if (!agencyId) throw new HttpError(400, "agencyId is required");

      const policy = await prisma.policy.create({
        data: {
          agencyId,
          type: body.type,
          name: body.name,
          summary: body.summary,
          benefits: body.benefits,
          eligibilityText: body.eligibilityText,
          tags: body.tags ?? [],
          region: body.region,
          minAge: body.minAge ?? null,
          maxAge: body.maxAge ?? null,
          minIncome: body.minIncome ?? null,
          maxIncome: body.maxIncome ?? null,
          premiumMin: body.premiumMin ?? null,
          premiumMax: body.premiumMax ?? null,
          coverageAmount: body.coverageAmount ?? null,
          documentsRequired: body.documentsRequired ?? null,
          officialUrl: body.officialUrl || null,
          isActive: body.isActive ?? true,
        },
        include: { agency: true },
      });

      res.status(201).json({ policy });
    } catch (error) {
      next(error);
    }
  },
);

policiesRouter.put(
  "/:id",
  requireAuth,
  requireRole("agency", "admin"),
  async (req, res, next) => {
    try {
      const existing = await prisma.policy.findUnique({ where: { id: String(req.params.id) } });
      if (!existing) throw new HttpError(404, "Policy not found");

      if (
        req.user!.role === "agency" &&
        existing.agencyId !== req.user!.agencyId
      ) {
        throw new HttpError(403, "Forbidden");
      }

      const body = upsertSchema.partial().parse(req.body);
      const { agencyId: nextAgencyId, officialUrl, ...rest } = body;
      const policy = await prisma.policy.update({
        where: { id: existing.id },
        data: {
          ...rest,
          ...(officialUrl !== undefined
            ? { officialUrl: officialUrl === "" ? null : officialUrl }
            : {}),
          ...(req.user!.role === "admin" && nextAgencyId
            ? { agencyId: nextAgencyId }
            : {}),
        },
        include: { agency: true },
      });

      res.json({ policy });
    } catch (error) {
      next(error);
    }
  },
);

policiesRouter.delete(
  "/:id",
  requireAuth,
  requireRole("agency", "admin"),
  async (req, res, next) => {
    try {
      const existing = await prisma.policy.findUnique({ where: { id: String(req.params.id) } });
      if (!existing) throw new HttpError(404, "Policy not found");
      if (
        req.user!.role === "agency" &&
        existing.agencyId !== req.user!.agencyId
      ) {
        throw new HttpError(403, "Forbidden");
      }

      await prisma.policy.delete({ where: { id: existing.id } });
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },
);
