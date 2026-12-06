import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";

import { prisma } from "../lib/prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { HttpError } from "../middleware/error.js";
import { streamChatReply } from "../services/chatAgent.js";
import {
  createGeneralThread,
  findOrCreatePolicyThread,
  requireThreadOwned,
} from "../services/chatThreads.js";

export const chatRouter = Router();

const limiter = rateLimit({
  windowMs: 60_000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
});

chatRouter.use(requireAuth, requireRole("user", "admin"));

chatRouter.get("/threads", async (req, res, next) => {
  try {
    const threads = await prisma.chatThread.findMany({
      where: { userId: req.user!.userId },
      orderBy: { updatedAt: "desc" },
      include: {
        policy: { select: { id: true, name: true, type: true } },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { content: true, role: true, createdAt: true },
        },
      },
    });
    res.json({
      threads: threads.map((t) => ({
        id: t.id,
        title: t.title,
        policyId: t.policyId,
        policy: t.policy,
        updatedAt: t.updatedAt,
        createdAt: t.createdAt,
        lastMessage: t.messages[0] ?? null,
      })),
    });
  } catch (error) {
    next(error);
  }
});

chatRouter.post("/threads", async (req, res, next) => {
  try {
    const body = z
      .object({
        title: z.string().trim().min(1).max(120).optional(),
        policyId: z.string().min(1).optional(),
        policyIds: z.array(z.string().min(1)).max(3).optional(),
        reusePolicyThread: z.boolean().optional().default(true),
      })
      .parse(req.body);

    const userId = req.user!.userId;

    if (body.policyIds && body.policyIds.length >= 2) {
      const policies = await prisma.policy.findMany({
        where: { id: { in: body.policyIds }, isActive: true },
        include: { agency: { select: { name: true, type: true } } },
      });
      if (policies.length < 2) {
        throw new HttpError(400, "Need at least two valid policies to compare");
      }
      const title =
        body.title?.trim() ||
        `Compare: ${policies.map((p) => p.name).join(" · ")}`.slice(0, 120);
      const thread = await prisma.chatThread.create({
        data: {
          userId,
          title,
          policyId: policies[0]!.id,
          contextJson: JSON.stringify({ compare: policies }),
        },
        include: {
          policy: { select: { id: true, name: true, type: true } },
        },
      });
      res.status(201).json({ thread });
      return;
    }

    const thread = body.policyId
      ? await findOrCreatePolicyThread(userId, body.policyId, {
          reuse: body.reusePolicyThread,
          title: body.title,
        })
      : await createGeneralThread(userId, body.title);

    res.status(201).json({ thread });
  } catch (error) {
    next(error);
  }
});

chatRouter.get("/threads/:id", async (req, res, next) => {
  try {
    const thread = await requireThreadOwned(req.user!.userId, req.params.id);
    const messages = await prisma.chatMessage.findMany({
      where: { threadId: thread.id, userId: req.user!.userId },
      orderBy: { createdAt: "asc" },
      take: 100,
    });
    let context = null;
    if (thread.contextJson) {
      try {
        context = JSON.parse(thread.contextJson);
      } catch {
        context = null;
      }
    }
    res.json({ thread, messages, context });
  } catch (error) {
    next(error);
  }
});

chatRouter.patch("/threads/:id", async (req, res, next) => {
  try {
    const body = z.object({ title: z.string().trim().min(1).max(120) }).parse(req.body);
    await requireThreadOwned(req.user!.userId, req.params.id);
    const thread = await prisma.chatThread.update({
      where: { id: req.params.id },
      data: { title: body.title },
      include: { policy: { select: { id: true, name: true, type: true } } },
    });
    res.json({ thread });
  } catch (error) {
    next(error);
  }
});

chatRouter.delete("/threads/:id", async (req, res, next) => {
  try {
    await requireThreadOwned(req.user!.userId, req.params.id);
    await prisma.chatThread.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

/** @deprecated use GET /threads/:id — kept briefly for older clients */
chatRouter.get("/history", async (req, res, next) => {
  try {
    const threadId = z.string().min(1).optional().parse(req.query.threadId);
    if (!threadId) {
      throw new HttpError(400, "threadId query param is required");
    }
    await requireThreadOwned(req.user!.userId, threadId);
    const messages = await prisma.chatMessage.findMany({
      where: { userId: req.user!.userId, threadId },
      orderBy: { createdAt: "desc" },
      take: 40,
    });
    res.json({ messages: messages.reverse() });
  } catch (error) {
    next(error);
  }
});

chatRouter.post("/", limiter, async (req, res, next) => {
  try {
    const body = z
      .object({
        threadId: z.string().min(1),
        message: z.string().trim().min(1).max(4000),
      })
      .parse(req.body);

    await requireThreadOwned(req.user!.userId, body.threadId);

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders?.();
    // Tip Express that this response is intentionally long-lived
    res.socket?.setNoDelay?.(true);

    for await (const event of streamChatReply(
      req.user!.userId,
      body.threadId,
      body.message,
    )) {
      if (event.type === "fallback") {
        res.write(`data: ${JSON.stringify({ type: "fallback", message: event.message })}\n\n`);
        res.write(`data: ${JSON.stringify({ type: "done" })}\n\n`);
        (res as { flush?: () => void }).flush?.();
        break;
      }
      res.write(`data: ${JSON.stringify(event)}\n\n`);
      (res as { flush?: () => void }).flush?.();
      if (event.type === "done" || event.type === "error") break;
    }

    res.end();
  } catch (error) {
    next(error);
  }
});
