import { GoogleGenerativeAI } from "@google/generative-ai";
import OpenAI from "openai";

import { env } from "../config/env.js";
import { canUseAi, recordAiUse } from "../lib/aiQuota.js";

export type LlmProvider = "gemini" | "openai" | null;

const GEMINI_FALLBACK_MODELS = [
  "gemini-3.6-flash",
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash-lite",
];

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

function geminiModelCandidates(): string[] {
  const primary = env.geminiModel;
  return [primary, ...GEMINI_FALLBACK_MODELS.filter((m) => m !== primary)];
}

function isTransientGeminiError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return (
    /\[503\b/.test(message) ||
    /\[429\b/.test(message) ||
    /high demand/i.test(message) ||
    /try again later/i.test(message) ||
    /unavailable/i.test(message) ||
    /resource.?exhausted/i.test(message)
  );
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function geminiModel(modelName: string, options: { system: string; json?: boolean }) {
  const genAI = new GoogleGenerativeAI(env.geminiApiKey!);
  return genAI.getGenerativeModel({
    model: modelName,
    systemInstruction: options.system,
    generationConfig: options.json
      ? { responseMimeType: "application/json", maxOutputTokens: 1024 }
      : { maxOutputTokens: 768 },
  });
}

async function generateWithGeminiModel(
  modelName: string,
  options: { system: string; user: string; json?: boolean },
): Promise<string | null> {
  const model = geminiModel(modelName, options);
  const result = await model.generateContent(options.user);
  return result.response.text().trim() || null;
}

/** Live Gemini token stream (falls back across models on 503). */
export async function* streamGeminiText(options: {
  system: string;
  user: string;
}): AsyncGenerator<string> {
  if (!env.geminiApiKey) return;

  let lastError: unknown;
  for (const modelName of geminiModelCandidates()) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const model = geminiModel(modelName, { system: options.system });
        const result = await model.generateContentStream(options.user);
        for await (const chunk of result.stream) {
          try {
            const text = chunk.text();
            if (text) yield text;
          } catch {
            // empty / non-text chunk
          }
        }
        return;
      } catch (error) {
        lastError = error;
        if (!isTransientGeminiError(error)) {
          throw error instanceof Error ? error : new Error(String(error));
        }
        await sleep(350 * (attempt + 1));
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Gemini stream failed");
}

async function generateWithOpenAi(options: {
  system: string;
  user: string;
  json?: boolean;
}): Promise<string | null> {
  if (!env.openaiApiKey) return null;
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
    let lastError: unknown;
    for (const modelName of geminiModelCandidates()) {
      for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
          return await generateWithGeminiModel(modelName, options);
        } catch (error) {
          lastError = error;
          if (!isTransientGeminiError(error)) break;
          await sleep(400 * (attempt + 1));
        }
      }
    }

    // Capacity outage on Gemini: try OpenAI if configured
    if (env.openaiApiKey) {
      try {
        return await generateWithOpenAi(options);
      } catch {
        // fall through to throw original Gemini error
      }
    }

    throw lastError instanceof Error
      ? lastError
      : new Error("Gemini request failed");
  }

  return generateWithOpenAi(options);
}
