import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";

import { prisma } from "../lib/prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { streamChatReply } from "../services/chatAgent.js";

export const chatRouter = Router();

const limiter = rateLimit({
  windowMs: 60_000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
});

chatRouter.use(requireAuth, requireRole("user", "admin"));

chatRouter.get("/history", async (req, res, next) => {
  try {
    const messages = await prisma.chatMessage.findMany({
      where: { userId: req.user!.userId },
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
    const body = z.object({ message: z.string().trim().min(1).max(4000) }).parse(req.body);

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    for await (const event of streamChatReply(req.user!.userId, body.message)) {
      if (event.type === "fallback") {
        res.write(`data: ${JSON.stringify({ type: "fallback", message: event.message })}\n\n`);
        res.write(`data: ${JSON.stringify({ type: "done" })}\n\n`);
        break;
      }
      res.write(`data: ${JSON.stringify(event)}\n\n`);
      if (event.type === "done" || event.type === "error") break;
    }

    res.end();
  } catch (error) {
    next(error);
  }
});
