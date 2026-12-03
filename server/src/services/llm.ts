import { GoogleGenerativeAI } from "@google/generative-ai";
import OpenAI from "openai";

import { env } from "../config/env.js";
import { canUseAi, recordAiUse } from "../lib/aiQuota.js";

export type LlmProvider = "gemini" | "openai" | null;

export function activeProvider(): LlmProvider {
  if (!env.aiEnabled) return null;
  if (env.geminiApiKey) return "gemini";
  if (env.openaiApiKey) return "openai";
  return null;
}

export function claimAiQuota(userId?: string): boolean {
  if (!userId) return true;
  if (!canUseAi(userId, env.aiDailyLimitPerUser)) return false;
  recordAiUse(userId);
  return true;
}

export async function generateText(options: {
  system: string;
  user: string;
  json?: boolean;
  userId?: string;
}): Promise<string | null> {
  const provider = activeProvider();
  if (!provider) return null;
  if (!claimAiQuota(options.userId)) return null;

  if (provider === "gemini") {
    const genAI = new GoogleGenerativeAI(env.geminiApiKey!);
    const model = genAI.getGenerativeModel({
      model: env.geminiModel,
      systemInstruction: options.system,
      generationConfig: options.json
        ? { responseMimeType: "application/json", maxOutputTokens: 1024 }
        : { maxOutputTokens: 512 },
    });
    const result = await model.generateContent(options.user);
    return result.response.text().trim() || null;
  }

  const openai = new OpenAI({ apiKey: env.openaiApiKey });
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    response_format: options.json ? { type: "json_object" } : undefined,
    max_tokens: options.json ? 1024 : 400,
    messages: [
      { role: "system", content: options.system },
      { role: "user", content: options.user },
    ],
  });
  return completion.choices[0]?.message?.content?.trim() ?? null;
}
