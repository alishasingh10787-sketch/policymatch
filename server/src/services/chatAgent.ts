import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";
import OpenAI from "openai";

import { env } from "../config/env.js";
import { prisma } from "../lib/prisma.js";
import {
  activeProvider,
  claimAiQuota,
  streamGeminiText,
} from "./llm.js";
import { touchThread } from "./chatThreads.js";

const tools: OpenAI.Chat.Completions.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "search_policies",
      description: "Search active insurance plans and government schemes",
      parameters: {
        type: "object",
        properties: {
          type: { type: "string", enum: ["insurance", "government", "both"] },
          search: { type: "string" },
          tag: { type: "string" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_policy",
      description: "Get one policy by id",
      parameters: {
        type: "object",
        properties: { policyId: { type: "string" } },
        required: ["policyId"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_my_profile",
      description: "Read the current user's requirements profile",
      parameters: { type: "object", properties: {} },
    },
  },
];

async function runTool(
  name: string,
  argsJson: string,
  userId: string,
): Promise<string> {
  const args = argsJson ? JSON.parse(argsJson) : {};
  if (name === "search_policies") {
    const type = args.type as string | undefined;
    const policies = await prisma.policy.findMany({
      where: {
        isActive: true,
        ...(type === "insurance" || type === "government" ? { type } : {}),
        ...(args.tag ? { tags: { has: String(args.tag) } } : {}),
        ...(args.search
          ? {
              OR: [
                { name: { contains: String(args.search), mode: "insensitive" } },
                { summary: { contains: String(args.search), mode: "insensitive" } },
              ],
            }
          : {}),
      },
      take: 8,
      select: {
        id: true,
        name: true,
        type: true,
        summary: true,
        tags: true,
        region: true,
        premiumMin: true,
      },
    });
    return JSON.stringify(policies);
  }

  if (name === "get_policy") {
    const policy = await prisma.policy.findUnique({
      where: { id: String(args.policyId) },
      include: { agency: { select: { name: true, type: true } } },
    });
    return JSON.stringify(policy ?? { error: "not found" });
  }

  if (name === "get_my_profile") {
    const profile = await prisma.userProfile.findUnique({ where: { userId } });
    return JSON.stringify(profile ?? { error: "no profile" });
  }

  return JSON.stringify({ error: "unknown tool" });
}

async function loadThreadContext(userId: string, threadId: string) {
  const thread = await prisma.chatThread.findFirst({
    where: { id: threadId, userId },
  });
  if (!thread) {
    throw new Error("Thread not found");
  }

  let pinnedPolicy: unknown = null;
  if (thread.contextJson) {
    try {
      pinnedPolicy = JSON.parse(thread.contextJson);
    } catch {
      pinnedPolicy = null;
    }
  } else if (thread.policyId) {
    pinnedPolicy = await prisma.policy.findUnique({
      where: { id: thread.policyId },
      include: { agency: { select: { name: true, type: true } } },
    });
  }

  const [profile, history] = await Promise.all([
    prisma.userProfile.findUnique({ where: { userId } }),
    prisma.chatMessage.findMany({
      where: { threadId, userId, role: { in: ["user", "assistant"] } },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);

  return { thread, pinnedPolicy, profile, history: history.reverse() };
}

async function* geminiChat(
  userId: string,
  threadId: string,
  message: string,
): AsyncGenerator<{ type: "token" | "done" | "error" | "fallback"; content?: string; message?: string }> {
  if (!claimAiQuota(userId)) {
    yield {
      type: "fallback",
      message:
        "Daily AI limit reached for your account. Try again tomorrow, or use Match without AI.",
    };
    return;
  }

  const { thread, pinnedPolicy, profile, history } = await loadThreadContext(
    userId,
    threadId,
  );

  await prisma.chatMessage.create({
    data: { userId, threadId, role: "user", content: message },
  });
  await touchThread(threadId, message);

  try {
    let full = "";
    for await (const token of streamGeminiText({
      system:
        "You are PolicyMatch Advisor for Indian insurance and government schemes. Prefer the pinnedPolicy in this thread when answering. Use ONLY catalog JSON provided. If unsure, say so. Keep answers short and civic-minded. Prefer short paragraphs and line breaks for readability.",
      user: JSON.stringify({
        question: message,
        threadTitle: thread.title,
        pinnedPolicy,
        profile,
        recentChat: history.map((m) => ({ role: m.role, content: m.content })),
      }),
    })) {
      full += token;
      yield { type: "token", content: token };
    }

    if (!full.trim()) {
      full =
        "I could not generate an answer right now. Try Match results instead.";
      yield { type: "token", content: full };
    }

    await prisma.chatMessage.create({
      data: { userId, threadId, role: "assistant", content: full },
    });
    await touchThread(threadId);
    yield { type: "done" };
  } catch (error) {
    yield {
      type: "error",
      message: error instanceof Error ? error.message : "Chat failed",
    };
  }
}

export async function* streamChatReply(
  userId: string,
  threadId: string,
  message: string,
): AsyncGenerator<{ type: "token" | "done" | "error" | "fallback"; content?: string; message?: string }> {
  const provider = activeProvider();
  if (!provider) {
    yield {
      type: "fallback",
      message:
        "AI advisor is offline. Add GEMINI_API_KEY (free) or OPENAI_API_KEY in server/.env — see docs/GEMINI_SETUP.md.",
    };
    return;
  }

  if (provider === "gemini") {
    yield* geminiChat(userId, threadId, message);
    return;
  }

  if (!claimAiQuota(userId)) {
    yield {
      type: "fallback",
      message:
        "Daily AI limit reached for your account. Try again tomorrow, or use Match without AI.",
    };
    return;
  }

  const openai = new OpenAI({ apiKey: env.openaiApiKey });
  const { thread, pinnedPolicy, history } = await loadThreadContext(userId, threadId);

  await prisma.chatMessage.create({
    data: { userId, threadId, role: "user", content: message },
  });
  await touchThread(threadId, message);

  const pinnedHint = pinnedPolicy
    ? ` This thread is focused on pinned policy: ${JSON.stringify(pinnedPolicy)}. Prefer get_policy for that id when clarifying details.`
    : "";

  const messages: ChatCompletionMessageParam[] = [
    {
      role: "system",
      content:
        "You are PolicyMatch Advisor for Indian insurance plans and government schemes. Use tools before answering specifics. Never invent coverage not returned by tools. Be clear and civic-minded." +
        pinnedHint +
        ` Thread title: ${thread.title}.`,
    },
    ...history.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
    { role: "user", content: message },
  ];

  try {
    let rounds = 0;
    while (rounds < 4) {
      rounds += 1;
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages,
        tools,
      });

      const choice = completion.choices[0];
      const toolCalls = choice?.message?.tool_calls;
      if (toolCalls && toolCalls.length > 0) {
        messages.push(choice.message);
        for (const call of toolCalls) {
          if (call.type !== "function") continue;
          const result = await runTool(
            call.function.name,
            call.function.arguments,
            userId,
          );
          messages.push({
            role: "tool",
            tool_call_id: call.id,
            content: result,
          });
        }
        continue;
      }

      const stream = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages,
        stream: true,
      });

      let full = "";
      for await (const chunk of stream) {
        const token = chunk.choices[0]?.delta?.content;
        if (token) {
          full += token;
          yield { type: "token", content: token };
        }
      }

      if (full.trim()) {
        await prisma.chatMessage.create({
          data: { userId, threadId, role: "assistant", content: full },
        });
      }
      await touchThread(threadId);
      yield { type: "done" };
      return;
    }

    yield { type: "error", message: "Too many tool rounds" };
  } catch (error) {
    yield {
      type: "error",
      message: error instanceof Error ? error.message : "Chat failed",
    };
  }
}
