import { Prisma } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";

import { hashPassword, signToken, verifyPassword } from "../lib/auth.js";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { HttpError } from "../middleware/error.js";

const registerSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

function publicUser(user: {
  id: string;
  name: string;
  email: string;
  role: string;
  agencyId: string | null;
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    agencyId: user.agencyId,
  };
}

export const authRouter = Router();

authRouter.post("/register", async (req, res, next) => {
  try {
    const body = registerSchema.parse(req.body);
    const passwordHash = await hashPassword(body.password);

    const user = await prisma.user.create({
      data: {
        name: body.name,
        email: body.email.toLowerCase(),
        passwordHash,
        role: "user",
      },
    });

    const token = signToken({ userId: user.id, role: user.role });
    res.status(201).json({ token, user: publicUser(user) });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      next(new HttpError(409, "Email already registered"));
      return;
    }
    next(error);
  }
});

const registerAgencySchema = registerSchema.extend({
  agency: z.object({
    name: z.string().trim().min(1).max(200),
    type: z.enum(["insurer", "facilitator", "department"]),
    description: z.string().trim().min(1),
    contactEmail: z.string().trim().email().max(255),
  }),
});

authRouter.post("/register-agency", async (req, res, next) => {
  try {
    const body = registerAgencySchema.parse(req.body);
    const passwordHash = await hashPassword(body.password);
    const email = body.email.toLowerCase();

    const user = await prisma.$transaction(async (tx) => {
      const agency = await tx.agency.create({
        data: {
          name: body.agency.name,
          type: body.agency.type,
          description: body.agency.description,
          contactEmail: body.agency.contactEmail.toLowerCase(),
        },
      });

      return tx.user.create({
        data: {
          name: body.name,
          email,
          passwordHash,
          role: "agency",
          agencyId: agency.id,
        },
      });
    });

    const token = signToken({ userId: user.id, role: user.role });
    res.status(201).json({ token, user: publicUser(user) });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      next(new HttpError(409, "Email already registered"));
      return;
    }
    next(error);
  }
});

authRouter.post("/login", async (req, res, next) => {
  try {
    const body = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({
      where: { email: body.email.toLowerCase() },
    });

    if (!user || !(await verifyPassword(body.password, user.passwordHash))) {
      throw new HttpError(401, "Invalid email or password");
    }

    const token = signToken({ userId: user.id, role: user.role });
    res.json({ token, user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

authRouter.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        agencyId: true,
      },
    });

    if (!user) {
      throw new HttpError(401, "Invalid or expired token");
    }

    res.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});
