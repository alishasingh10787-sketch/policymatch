import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";
import OpenAI from "openai";

import { env } from "../config/env.js";
import { prisma } from "../lib/prisma.js";
import { activeProvider, claimAiQuota, generateText } from "./llm.js";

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

async function* geminiChat(
  userId: string,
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

  const [profile, policies, history] = await Promise.all([
    prisma.userProfile.findUnique({ where: { userId } }),
    prisma.policy.findMany({
      where: { isActive: true },
      take: 12,
      select: {
        id: true,
        name: true,
        type: true,
        summary: true,
        tags: true,
        region: true,
        premiumMin: true,
        benefits: true,
      },
    }),
    prisma.chatMessage.findMany({
      where: { userId, role: { in: ["user", "assistant"] } },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);

  await prisma.chatMessage.create({
    data: { userId, role: "user", content: message },
  });

  try {
    const text = await generateText({
      // quota already claimed above
      userId: undefined,
      system:
        "You are PolicyMatch Advisor for Indian insurance and government schemes. Use ONLY the catalog JSON provided. If unsure, say so. Keep answers short and civic-minded.",
      user: JSON.stringify({
        question: message,
        profile,
        catalog: policies,
        recentChat: history.reverse().map((m) => ({ role: m.role, content: m.content })),
      }),
    });

    const full =
      text?.trim() ||
      "I could not generate an answer right now. Try Match results instead.";

    // stream in small chunks for UI feel
    const parts = full.match(/.{1,24}/gs) ?? [full];
    for (const part of parts) {
      yield { type: "token", content: part };
    }

    await prisma.chatMessage.create({
      data: { userId, role: "assistant", content: full },
    });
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
    yield* geminiChat(userId, message);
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
  const history = await prisma.chatMessage.findMany({
    where: { userId, role: { in: ["user", "assistant"] } },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  await prisma.chatMessage.create({
    data: { userId, role: "user", content: message },
  });

  const messages: ChatCompletionMessageParam[] = [
    {
      role: "system",
      content:
        "You are PolicyMatch Advisor for Indian insurance plans and government schemes. Use tools before answering specifics. Never invent coverage not returned by tools. Be clear and civic-minded.",
    },
    ...history.reverse().map((m) => ({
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
          data: { userId, role: "assistant", content: full },
        });
      }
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
