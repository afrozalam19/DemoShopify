import { CATEGORIES, CategorySlug, SECONDARY_QUESTION_CONFIG } from "@/lib/data/categories";
import { Application, Frequency, RequirementSlots, SpecialRequirement } from "@/types";

/**
 * Deterministic natural-language extraction — no external LLM call.
 * Kept as a pure function so it can be swapped for a Claude/OpenAI-backed
 * parser later without changing the conversation engine or UI contract.
 */

// Ordered most-specific-first so e.g. "electric chain hoist" is not
// mis-detected as the generic "manual-chain-hoists" fallback.
const CATEGORY_PATTERNS: { slug: CategorySlug; pattern: RegExp }[] = [
  { slug: "electric-chain-hoists", pattern: /electric\s*chain\s*hoist/i },
  { slug: "ratchet-lever-hoists", pattern: /ratchet\s*lever|lever\s*hoist|ratchet\s*hoist/i },
  { slug: "combined-manual-chain-hoists", pattern: /combined\s*(manual\s*)?chain\s*hoist|hoist.*trolley/i },
  { slug: "air-hoists", pattern: /\bair\s*hoist|pneumatic\s*hoist/i },
  { slug: "cable-festoon-system", pattern: /festoon/i },
  { slug: "pump-lifting-chains", pattern: /pump\s*(lifting\s*)?chain/i },
  { slug: "hydraulic-puller-kits", pattern: /puller\s*kit|hydraulic\s*puller/i },
  { slug: "hydraulic-lifting-cylinders", pattern: /lifting\s*cylinder|hydraulic\s*cylinder/i },
  { slug: "hydraulic-hand-pumps", pattern: /hand\s*pump|battery\s*(power\s*)?pump/i },
  { slug: "manhole-cover-lifters", pattern: /manhole/i },
  { slug: "lifting-clamps", pattern: /\bclamp/i },
  { slug: "chain-lifting-slings", pattern: /\bsling/i },
  { slug: "lifting-jacks", pattern: /\bjack\b/i },
  { slug: "electric-winches", pattern: /\bwinch/i },
  { slug: "manual-chain-hoists", pattern: /chain\s*block|manual\s*chain\s*hoist|chain\s*hoist/i },
  { slug: "hydraulic-lifting", pattern: /\bhydraulic\b/i },
];

export function detectCategory(text: string): CategorySlug | undefined {
  return CATEGORY_PATTERNS.find((c) => c.pattern.test(text))?.slug;
}

export function categoryLabel(slug: CategorySlug): string {
  return CATEGORIES.find((c) => c.slug === slug)?.name ?? slug;
}

function extractCapacityTon(text: string): number | undefined {
  const tonMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:t\b|ton(?:ne)?s?)/i);
  if (tonMatch) return parseFloat(tonMatch[1]);

  const kgMatch = text.match(/(\d[\d,]*)\s*kg/i);
  if (kgMatch) return parseFloat(kgMatch[1].replace(/,/g, "")) / 1000;

  return undefined;
}

/** Extracts a metres or millimetres value — interpretation depends on the active category's unit. */
function extractSecondaryValue(text: string, unit: "m" | "mm" | undefined): number | undefined {
  if (!unit) return undefined;

  if (unit === "mm") {
    const mmMatch = text.match(/(\d+(?:\.\d+)?)\s*mm\b/i);
    if (mmMatch) return parseFloat(mmMatch[1]);
    const cmMatch = text.match(/(\d+(?:\.\d+)?)\s*cm\b/i);
    if (cmMatch) return parseFloat(cmMatch[1]) * 10;
    return undefined;
  }

  const metreMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:m\b|metre|meter)/i);
  if (metreMatch) return parseFloat(metreMatch[1]);

  const feetMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:ft\b|feet|foot)/i);
  if (feetMatch) return Math.round(parseFloat(feetMatch[1]) * 0.3048 * 10) / 10;

  return undefined;
}

function extractEnvironment(text: string): RequirementSlots["environment"] {
  const outdoor = /\boutdoor|outside|marine|shipyard|dockside|construction site\b/i.test(text);
  const indoor = /\bindoor|inside|workshop|warehouse|garage|factory floor\b/i.test(text);
  if (outdoor && indoor) return "Both";
  if (outdoor) return "Outdoor";
  if (indoor) return "Indoor";
  return undefined;
}

function extractApplication(text: string): { application?: Application; raw?: string } {
  if (/workshop|garage/i.test(text)) return { application: "Workshop", raw: "workshop" };
  if (/industrial|factory|plant|production line/i.test(text))
    return { application: "Industrial", raw: "industrial" };
  if (/construction|building site|site work/i.test(text))
    return { application: "Construction", raw: "construction" };
  if (/marine|shipyard|dock|outdoor/i.test(text))
    return { application: "Outdoor / Marine", raw: "outdoor / marine" };
  if (/general|everyday|misc|various/i.test(text)) return { application: "General", raw: "general" };
  return {};
}

function extractFrequency(text: string): Frequency | undefined {
  if (/\bdaily|every day|frequent|constantly|all the time\b/i.test(text)) return "Frequent";
  if (/\boccasional|rarely|now and then|once in a while\b/i.test(text)) return "Occasional";
  if (/\bregular(ly)?\b/i.test(text)) return "Regular";
  return undefined;
}

function extractSpecialRequirement(text: string): SpecialRequirement | "None" | undefined {
  if (/heavy duty|heavy-duty|demanding|constant use/i.test(text)) return "Heavy Duty";
  if (/low headroom|tight space|confined/i.test(text)) return "Low Headroom";
  if (/corrosion|rust|marine grade|stainless/i.test(text)) return "Corrosion Resistant";
  if (/\bno\b|none|nothing special|not really|no special/i.test(text)) return "None";
  return undefined;
}

function extractBudgetMax(text: string): number | undefined {
  const mentionsBudget = /budget|under|less than|cheap|no more than|up to/i.test(text);
  const amount = text.match(/£\s*(\d{2,4})|(\d{2,4})\s*(?:pounds|gbp)/i);
  if (mentionsBudget && amount) {
    return parseFloat(amount[1] ?? amount[2]);
  }
  return undefined;
}

export function parseMessage(text: string, activeCategory?: CategorySlug): Partial<RequirementSlots> {
  const detectedCategory = detectCategory(text);
  const application = extractApplication(text);
  const secondaryUnit = SECONDARY_QUESTION_CONFIG[activeCategory ?? detectedCategory ?? "manual-chain-hoists"]?.unit;

  const parsed: Partial<RequirementSlots> = {
    categorySlug: detectedCategory,
    categoryLabel: detectedCategory ? categoryLabel(detectedCategory) : undefined,
    capacityTon: extractCapacityTon(text),
    secondaryValue: extractSecondaryValue(text, secondaryUnit),
    environment: extractEnvironment(text),
    application: application.application,
    applicationRaw: application.raw,
    frequency: extractFrequency(text),
    specialRequirement: extractSpecialRequirement(text),
    budgetMax: extractBudgetMax(text),
  };

  // Strip undefined keys so callers can safely spread this over existing slots.
  return Object.fromEntries(
    Object.entries(parsed).filter(([, v]) => v !== undefined)
  ) as Partial<RequirementSlots>;
}
