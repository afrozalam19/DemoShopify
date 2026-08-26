import { RequirementSlots } from "@/types";
import { categoryLabel } from "../parseMessage";
import { geminiProvider } from "./gemini";
import { groqProvider } from "./groq";
import { openaiProvider } from "./openai";
import { LLMProvider } from "./types";

/**
 * Priority order: OpenAI first when configured (the intended production
 * path), then the free demo providers (Groq, then Gemini). If every
 * configured provider fails (network error, bad key, rate limit, timeout),
 * or none are configured at all, the caller falls back to the deterministic
 * regex parser in lib/ai/parseMessage.ts — the assistant never stops working.
 */
const PROVIDERS: LLMProvider[] = [openaiProvider, groqProvider, geminiProvider];

const TIMEOUT_MS = 6000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error("LLM request timed out")), ms)),
  ]);
}

export function hasConfiguredLLMProvider(): boolean {
  return PROVIDERS.some((p) => p.isConfigured());
}

/**
 * Tries each configured provider in order. Returns providerUsed = null only
 * if every configured provider threw — that's the signal to fall back to
 * the deterministic parser, as opposed to a provider succeeding with "no new
 * information found" (a valid, non-empty result of {}).
 */
export async function extractSlotsWithLLM(
  message: string,
  knownSlots: RequirementSlots
): Promise<{ slots: Partial<RequirementSlots>; providerUsed: string | null }> {
  for (const provider of PROVIDERS) {
    if (!provider.isConfigured()) continue;
    try {
      const result = await withTimeout(provider.extractSlots(message, knownSlots), TIMEOUT_MS);
      const withLabel: Partial<RequirementSlots> = result.categorySlug
        ? { ...result, categoryLabel: categoryLabel(result.categorySlug) }
        : result;
      return { slots: withLabel, providerUsed: provider.name };
    } catch (err) {
      console.error(`[ai] ${provider.name} extraction failed, trying next provider`, err);
    }
  }
  return { slots: {}, providerUsed: null };
}
