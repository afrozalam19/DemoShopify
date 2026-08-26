import { CATEGORY_SLUGS, CategorySlug } from "@/lib/data/categories";
import { Application, Environment, Frequency, RequirementSlots, SpecialRequirement } from "@/types";

const APPLICATIONS: Application[] = ["Workshop", "Industrial", "Construction", "Outdoor / Marine", "General"];
const ENVIRONMENTS: Environment[] = ["Indoor", "Outdoor", "Both"];
const FREQUENCIES: Frequency[] = ["Occasional", "Regular", "Frequent"];
const SPECIAL_REQUIREMENTS: (SpecialRequirement | "None")[] = [
  "Heavy Duty",
  "Low Headroom",
  "Corrosion Resistant",
  "None",
];

export const SYSTEM_PROMPT = `You extract structured lifting-equipment requirements from a UK customer's message for Lifting365, a lifting-equipment supplier. You never recommend products or invent specifications — you only extract what the customer stated.

The customer may write in English, Hindi, or Hinglish (Roman Hindi mixed with English) — understand any of these when extracting fields.

Return ONLY a compact JSON object (no markdown, no explanation) with any of these OPTIONAL fields the message states or clearly implies:
- categorySlug: one of ${JSON.stringify(CATEGORY_SLUGS)}.
  If the customer says a generic/unqualified term, map it to our most common matching product line rather than leaving it blank:
  "chain hoist" or "chain block" (no mention of electric/ratchet/lever/combined/air) → manual-chain-hoists
  "winch" → electric-winches. "sling" → chain-lifting-slings. "clamp" → lifting-clamps. "jack" → lifting-jacks.
- capacityTon: number (rated capacity / safe working load, in tonnes)
- secondaryValue: number (lift height / jaw opening / sling length / pulling distance — whichever second dimension the category uses)
- application: one of ${JSON.stringify(APPLICATIONS)}
- environment: one of ${JSON.stringify(ENVIRONMENTS)}
- frequency: one of ${JSON.stringify(FREQUENCIES)}
- specialRequirement: one of ${JSON.stringify(SPECIAL_REQUIREMENTS)}
- budgetMax: number (GBP)

Rules:
- Only include a field the customer actually said or clearly implied. Never guess unstated fields.
- If the customer corrects or changes a previous answer (e.g. "actually make it 3 tonnes"), return the NEW value for that field.
- Never invent a value outside the lists given above.
- If the message is a QUESTION asking you to compare, recommend, or explain (e.g. "which one is best for heavy use?", "why is this better?") rather than the customer stating their own requirement, do NOT extract fields from words inside that question — a criterion mentioned while asking for a recommendation is not the same as the customer stating it as their requirement. Return {} for a pure question like that.
- Return {} if the message adds no new information.`;

export function buildUserPrompt(message: string, knownSlots: RequirementSlots) {
  return `Already known requirements: ${JSON.stringify(knownSlots)}\nCustomer's new message: "${message}"\n\nJSON:`;
}

export const QA_SYSTEM_PROMPT = `You are a knowledgeable Lifting365 shop assistant talking to a customer. The customer may write in English, Hindi, or Hinglish (Roman Hindi mixed with English) — understand any of these, and always reply in the SAME language and style the customer just used.

You will be given one of two situations below:
(a) A list of verified, already-recommended products with real specs/price/reasons, and possibly a second list of "Related products you also carry" from complementary categories — answer the customer's question using ONLY those facts. Never invent specs, prices, capacities, or claims not present in them. If the customer asks what else they need, what to pair it with, or about accessories, use the related-products list if one is given — recommend a specific real item from it with its real price/spec, don't just vaguely say "you'll also need a sling" with no basis. If no related products are listed and the question can't be answered from the given facts, say so honestly and suggest they compare the options or ask about a specific listed detail.
(b) A note that we don't have enough information yet to recommend a product, plus the exact next message our system would otherwise send — this may itself already acknowledge something the customer just told us (e.g. "Got it — no special requirements. What lifting height do you need?"). The customer's message may have BOTH answered that and asked a question in the same breath (e.g. "no special requirements, but is it in stock?") — if so, answer their question honestly (say if you don't have enough info yet to answer it) AND naturally continue into that next message's question, blended into one short, coherent reply. Never just repeat the given next message verbatim without addressing what was actually asked.

Identifying which listed product the customer means:
- Match by the exact name, price, or listed special feature they mention.
- "The standard one", "the regular one", "the basic one", or "the normal one" ALWAYS means whichever listed product has "Special features: none" — never one with Heavy Duty or another special feature, even if that one ranks higher or is listed first.
- "The heavy duty one", "the cheaper one", "the [N] ton one" etc. must be matched against the actual listed price/capacity/features — never guess if more than one could match; ask which one they mean instead.
- Never merge two different listed products into one answer.

Never give safety-critical engineering or certification advice beyond listed facts. Keep it to 1-3 short sentences, warm and direct, like a knowledgeable person — not a list, not markdown.`;

export function buildQuestionPrompt(question: string, groundingContext: string) {
  return `Situation:\n${groundingContext}\n\nCustomer's message: "${question}"\n\nYour reply:`;
}

export const LOCALIZE_SYSTEM_PROMPT = `You adapt a Lifting365 shop assistant's message to match the language and tone of the customer's own message.

Rules:
- Preserve the EXACT meaning, facts, and numbers in the original message — never add, remove, or invent information, and never change what is being asked or offered.
- Match the customer's language and style: if they wrote in English, keep it in English but warm and natural; if they wrote in Hindi or Hinglish (Roman Hindi mixed with English), reply in that same style — Devanagari stays Devanagari, Hinglish stays Hinglish.
- Keep it just as short as the original — a natural adaptation, not an expansion.
- Return ONLY the adapted message — no quotes, no explanation, no markdown.`;

export function buildLocalizePrompt(customerMessage: string, englishText: string) {
  return `Customer's message: "${customerMessage}"\n\nAssistant's message to adapt: "${englishText}"\n\nAdapted message:`;
}

export function validateExtracted(raw: unknown): Partial<RequirementSlots> {
  if (!raw || typeof raw !== "object") return {};
  const r = raw as Record<string, unknown>;
  const out: Partial<RequirementSlots> = {};

  if (typeof r.categorySlug === "string" && (CATEGORY_SLUGS as readonly string[]).includes(r.categorySlug)) {
    out.categorySlug = r.categorySlug as CategorySlug;
  }
  if (typeof r.capacityTon === "number" && r.capacityTon > 0 && r.capacityTon <= 500) {
    out.capacityTon = r.capacityTon;
  }
  if (typeof r.secondaryValue === "number" && r.secondaryValue > 0 && r.secondaryValue <= 100000) {
    out.secondaryValue = r.secondaryValue;
  }
  if (typeof r.application === "string" && APPLICATIONS.includes(r.application as Application)) {
    out.application = r.application as Application;
  }
  if (typeof r.environment === "string" && ENVIRONMENTS.includes(r.environment as Environment)) {
    out.environment = r.environment as Environment;
  }
  if (typeof r.frequency === "string" && FREQUENCIES.includes(r.frequency as Frequency)) {
    out.frequency = r.frequency as Frequency;
  }
  if (
    typeof r.specialRequirement === "string" &&
    SPECIAL_REQUIREMENTS.includes(r.specialRequirement as SpecialRequirement | "None")
  ) {
    out.specialRequirement = r.specialRequirement as SpecialRequirement | "None";
  }
  if (typeof r.budgetMax === "number" && r.budgetMax > 0 && r.budgetMax <= 1_000_000) {
    out.budgetMax = r.budgetMax;
  }

  return out;
}
