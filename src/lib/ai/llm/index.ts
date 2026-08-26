import { getComplementaryProducts } from "@/lib/data/products";
import { MatchResult, RequirementSlots } from "@/types";
import { categoryLabel } from "../parseMessage";
import { geminiProvider } from "./gemini";
import { groqProvider } from "./groq";
import { openaiProvider } from "./openai";
import {
  buildLocalizePrompt,
  buildQuestionPrompt,
  buildUserPrompt,
  LOCALIZE_SYSTEM_PROMPT,
  QA_SYSTEM_PROMPT,
  SYSTEM_PROMPT,
  validateExtracted,
} from "./prompt";
import { LLMProvider } from "./types";

/**
 * Priority order: OpenAI first when configured (the intended production
 * path), then the free demo providers (Groq, then Gemini). If every
 * configured provider fails (network error, bad key, rate limit, timeout),
 * or none are configured at all, the caller falls back to the deterministic
 * regex parser in lib/ai/parseMessage.ts — the assistant never stops working.
 */
const PROVIDERS: LLMProvider[] = [openaiProvider, groqProvider, geminiProvider];

// Reasoning models (Groq's gpt-oss, Gemini 3.6 Flash) can take 3-6s under
// load for hidden "thinking" tokens before the real answer — generous
// enough that a slow-but-healthy call isn't mistaken for a dead provider.
const TIMEOUT_MS = 10000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error("LLM request timed out")), ms)),
  ]);
}

export function hasConfiguredLLMProvider(): boolean {
  return PROVIDERS.some((p) => p.isConfigured());
}

/** Tries each configured provider in order, returning the first successful completion or null if all fail/none configured. */
async function tryProviders(
  systemPrompt: string,
  userPrompt: string,
  opts?: { jsonMode?: boolean }
): Promise<{ content: string; providerUsed: string } | null> {
  for (const provider of PROVIDERS) {
    if (!provider.isConfigured()) continue;
    try {
      const content = await withTimeout(provider.complete(systemPrompt, userPrompt, opts), TIMEOUT_MS);
      return { content, providerUsed: provider.name };
    } catch (err) {
      console.error(`[ai] ${provider.name} completion failed, trying next provider`, err);
    }
  }
  return null;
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
  const result = await tryProviders(SYSTEM_PROMPT, buildUserPrompt(message, knownSlots), { jsonMode: true });
  if (!result) return { slots: {}, providerUsed: null };

  try {
    const parsed = validateExtracted(JSON.parse(result.content));
    const withLabel: Partial<RequirementSlots> = parsed.categorySlug
      ? { ...parsed, categoryLabel: categoryLabel(parsed.categorySlug) }
      : parsed;
    return { slots: withLabel, providerUsed: result.providerUsed };
  } catch (err) {
    console.error(`[ai] ${result.providerUsed} returned unparseable JSON`, err);
    return { slots: {}, providerUsed: null };
  }
}

function buildGroundingContext(matches: MatchResult[]): string {
  const primary = matches
    .map((m) => {
      const spec = m.product.secondarySpec
        ? `, ${m.product.secondarySpec.label}: ${m.product.secondarySpec.value}${m.product.secondarySpec.unit}`
        : "";
      const reasons = m.reasons.length > 0 ? m.reasons.join("; ") : "none listed";
      const caveats = m.unmet.length > 0 ? m.unmet.join("; ") : "none";
      const features = m.product.specialFeatures.length > 0 ? m.product.specialFeatures.join(", ") : "none";
      return [
        `${m.rank}. ${m.product.name}`,
        `Price: £${m.product.price.toFixed(2)}`,
        `Capacity: ${m.product.capacityTon}T${spec}`,
        `Effort: ${m.product.effort}`,
        `Weight: ${m.product.weightKg}kg`,
        `Material: ${m.product.material}`,
        `Application: ${m.product.application.join(", ")}`,
        `Environment: ${m.product.environment}`,
        `Special features: ${features}`,
        `Rating: ${m.product.rating}/5 (${m.product.reviewCount} reviews)`,
        `Availability: ${m.availability} (${m.stockQuantity} units)`,
        `Why it was recommended: ${reasons}`,
        `Caveats: ${caveats}`,
      ].join(", ");
    })
    .join("\n");

  const related = getComplementaryProducts(matches[0].product.category);
  if (related.length === 0) return `Recommended products:\n${primary}`;

  const relatedText = related
    .map((p) => {
      const spec = p.secondarySpec ? `, ${p.secondarySpec.label}: ${p.secondarySpec.value}${p.secondarySpec.unit}` : "";
      return `- ${p.name}: £${p.price.toFixed(2)}, ${p.capacityTon > 0 ? `${p.capacityTon}T capacity` : ""}${spec}, ${p.description}`;
    })
    .join("\n");

  return `Recommended products:\n${primary}\n\nRelated products you also carry (for "what else do I need" / accessory questions):\n${relatedText}`;
}

/**
 * Answers a genuine customer question (not a new requirement) grounded
 * strictly in the already-verified, already-ranked matches — never a fresh
 * LLM opinion detached from the deterministic scoring. Falls back to a
 * safe, honest non-answer if no provider is configured or all fail.
 */
export async function answerQuestionWithLLM(question: string, matches: MatchResult[]): Promise<string> {
  if (matches.length === 0) {
    return "Good question — once I know what you need, I'll be able to compare specific products for you.";
  }
  const grounding = buildGroundingContext(matches);
  const result = await tryProviders(QA_SYSTEM_PROMPT, buildQuestionPrompt(question, grounding));
  return result?.content ?? "That's a good question — take a look at the reasons listed on each product above, or use Compare to see them side by side.";
}

/**
 * Handles a genuine question asked BEFORE we have enough requirements to
 * recommend anything yet — e.g. "which one should I get?" right after the
 * category question. Acknowledges it naturally (in whatever language/style
 * the customer used) and re-asks the still-pending question, instead of a
 * robotic verbatim repeat. Returns null if no LLM is configured or every
 * configured provider fails — the caller falls back to the deterministic
 * clarify-and-repeat behaviour in that case.
 */
export async function answerInProgressQuestion(question: string, pendingTurnText: string): Promise<string | null> {
  const grounding = `We don't have enough information yet to recommend a product.\nOur next message would be: "${pendingTurnText}"`;
  const result = await tryProviders(QA_SYSTEM_PROMPT, buildQuestionPrompt(question, grounding));
  return result?.content ?? null;
}

/**
 * Adapts a deterministically-generated English assistant line into the
 * customer's own language/style, preserving its exact meaning. Used for the
 * normal slot-filling flow (acknowledgment + next question) so the whole
 * conversation — not just the free-form Q&A branches — matches whatever
 * language the customer is writing in. Returns null (caller keeps the
 * English original) if no LLM is configured or every provider fails.
 */
export async function localizeReply(customerMessage: string, englishText: string): Promise<string | null> {
  const result = await tryProviders(LOCALIZE_SYSTEM_PROMPT, buildLocalizePrompt(customerMessage, englishText));
  return result?.content ?? null;
}
