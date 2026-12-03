import type { Role } from "@prisma/client";
import type { NextFunction, Request, Response } from "express";

import { verifyToken } from "../lib/auth.js";
import { prisma } from "../lib/prisma.js";
import type { AuthUser } from "../types.js";

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const [scheme, token] = req.headers.authorization?.split(" ") ?? [];

  if (scheme !== "Bearer" || !token) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }

  try {
    const payload = verifyToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, role: true, agencyId: true },
    });

    if (!user) {
      res.status(401).json({ error: "Invalid or expired token" });
      return;
    }

    req.user = { userId: user.id, role: user.role, agencyId: user.agencyId };
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }

    if (!roles.includes(req.user.role as Role)) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }

    next();
  };
}

/** Attach user when Bearer token present; never reject. */
export async function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const [scheme, token] = req.headers.authorization?.split(" ") ?? [];
  if (scheme !== "Bearer" || !token) {
    next();
    return;
  }
  try {
    const payload = verifyToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, role: true, agencyId: true },
    });
    if (user) {
      req.user = { userId: user.id, role: user.role, agencyId: user.agencyId };
    }
  } catch {
    // ignore invalid token for optional auth
  }
  next();
}
