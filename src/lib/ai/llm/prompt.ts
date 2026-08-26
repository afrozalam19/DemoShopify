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
- Return {} if the message adds no new information.`;

export function buildUserPrompt(message: string, knownSlots: RequirementSlots) {
  return `Already known requirements: ${JSON.stringify(knownSlots)}\nCustomer's new message: "${message}"\n\nJSON:`;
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
