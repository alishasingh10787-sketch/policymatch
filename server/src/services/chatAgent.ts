import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";
import OpenAI from "openai";

import { env } from "../config/env.js";
import { prisma } from "../lib/prisma.js";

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

export async function* streamChatReply(
  userId: string,
  message: string,
): AsyncGenerator<{ type: "token" | "done" | "error" | "fallback"; content?: string; message?: string }> {
  if (!env.openaiApiKey) {
    yield {
      type: "fallback",
      message:
        "AI advisor is offline (no OPENAI_API_KEY). Use Match to filter policies, or add an API key to enable chat.",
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
