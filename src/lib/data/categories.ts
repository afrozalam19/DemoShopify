export const CATEGORY_SLUGS = [
  "manual-chain-hoists",
  "ratchet-lever-hoists",
  "combined-manual-chain-hoists",
  "air-hoists",
  "electric-chain-hoists",
  "cable-festoon-system",
  "pump-lifting-chains",
  "lifting-jacks",
  "hydraulic-lifting",
  "hydraulic-puller-kits",
  "hydraulic-lifting-cylinders",
  "hydraulic-hand-pumps",
  "chain-lifting-slings",
  "manhole-cover-lifters",
  "lifting-clamps",
  "electric-winches",
] as const;

export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

/** Groups categories onto one of a handful of illustrative placeholder glyphs. */
export type IconFamily = "hoist" | "winch" | "sling" | "clamp" | "jack" | "festoon";

export interface Category {
  slug: CategorySlug;
  name: string;
  iconFamily: IconFamily;
}

export const CATEGORIES: Category[] = [
  { slug: "manual-chain-hoists", name: "Manual Chain Block Hoists", iconFamily: "hoist" },
  { slug: "ratchet-lever-hoists", name: "Ratchet Lever Hoists", iconFamily: "hoist" },
  { slug: "combined-manual-chain-hoists", name: "Combined Manual Chain Hoists", iconFamily: "hoist" },
  { slug: "air-hoists", name: "Air Hoists", iconFamily: "hoist" },
  { slug: "electric-chain-hoists", name: "Electric Chain Hoists", iconFamily: "hoist" },
  { slug: "cable-festoon-system", name: "Cable Festoon System", iconFamily: "festoon" },
  { slug: "pump-lifting-chains", name: "Pump Lifting Chains", iconFamily: "sling" },
  { slug: "lifting-jacks", name: "Lifting Jacks", iconFamily: "jack" },
  { slug: "hydraulic-lifting", name: "Hydraulic Lifting", iconFamily: "jack" },
  { slug: "hydraulic-puller-kits", name: "Hydraulic Puller Kits", iconFamily: "jack" },
  { slug: "hydraulic-lifting-cylinders", name: "Hydraulic Lifting Cylinders", iconFamily: "jack" },
  { slug: "hydraulic-hand-pumps", name: "Hydraulic Hand & Battery Power Pumps", iconFamily: "jack" },
  { slug: "chain-lifting-slings", name: "Chain Lifting Slings", iconFamily: "sling" },
  { slug: "manhole-cover-lifters", name: "Manhole Cover Lifters", iconFamily: "clamp" },
  { slug: "lifting-clamps", name: "Lifting Clamps", iconFamily: "clamp" },
  { slug: "electric-winches", name: "Electric Winches", iconFamily: "winch" },
];

/**
 * Real-world "what goes with this" pairings, so the AI can point to
 * genuinely-stocked complementary products (e.g. a sling to rig onto a
 * chain hoist) instead of vaguely suggesting accessories we can't back
 * with real catalogue data.
 */
export const COMPLEMENTARY_CATEGORIES: Partial<Record<CategorySlug, CategorySlug[]>> = {
  "manual-chain-hoists": ["chain-lifting-slings", "lifting-clamps"],
  "ratchet-lever-hoists": ["chain-lifting-slings", "lifting-clamps"],
  "combined-manual-chain-hoists": ["chain-lifting-slings", "lifting-clamps"],
  "air-hoists": ["chain-lifting-slings", "lifting-clamps"],
  "electric-chain-hoists": ["chain-lifting-slings", "cable-festoon-system"],
  "cable-festoon-system": ["electric-chain-hoists"],
  "pump-lifting-chains": ["chain-lifting-slings"],
  "lifting-jacks": ["hydraulic-hand-pumps"],
  "hydraulic-lifting": ["hydraulic-hand-pumps"],
  "hydraulic-puller-kits": ["hydraulic-hand-pumps"],
  "hydraulic-lifting-cylinders": ["hydraulic-hand-pumps"],
  "hydraulic-hand-pumps": ["hydraulic-lifting-cylinders", "hydraulic-puller-kits"],
  "chain-lifting-slings": ["manual-chain-hoists", "lifting-clamps"],
  "manhole-cover-lifters": ["lifting-clamps"],
  "lifting-clamps": ["chain-lifting-slings"],
  "electric-winches": ["chain-lifting-slings"],
};

export function getCategory(slug: CategorySlug): Category {
  const found = CATEGORIES.find((c) => c.slug === slug);
  if (!found) throw new Error(`Unknown category slug: ${slug}`);
  return found;
}

/**
 * Drives the AI conversation's category-specific follow-up question.
 * Every category shares the same "capacity / WLL in tonnes" question;
 * this config only covers the second, category-specific dimension.
 */
export interface SecondaryQuestionConfig {
  label: string;
  unit: "m" | "mm";
  question: string;
  quickReplies: string[];
}

export const SECONDARY_QUESTION_CONFIG: Partial<Record<CategorySlug, SecondaryQuestionConfig>> = {
  "manual-chain-hoists": {
    label: "Lift height",
    unit: "m",
    question: "What lifting height do you need?",
    quickReplies: ["3 metres", "5 metres", "10 metres"],
  },
  "ratchet-lever-hoists": {
    label: "Lift height",
    unit: "m",
    question: "What lifting height do you need?",
    quickReplies: ["1.5 metres", "3 metres", "6 metres"],
  },
  "combined-manual-chain-hoists": {
    label: "Lift height",
    unit: "m",
    question: "What lifting height do you need?",
    quickReplies: ["3 metres", "5 metres"],
  },
  "air-hoists": {
    label: "Lift height",
    unit: "m",
    question: "What lifting height do you need?",
    quickReplies: ["5 metres", "10 metres"],
  },
  "electric-chain-hoists": {
    label: "Lift height",
    unit: "m",
    question: "What lifting height do you need?",
    quickReplies: ["6 metres", "12 metres", "20 metres"],
  },
  "cable-festoon-system": {
    label: "System length",
    unit: "m",
    question: "What total system length do you need?",
    quickReplies: ["10 metres", "20 metres", "30 metres"],
  },
  "pump-lifting-chains": {
    label: "Chain length",
    unit: "m",
    question: "What chain length do you need?",
    quickReplies: ["1 metre", "2 metres", "3 metres"],
  },
  "lifting-jacks": {
    label: "Lift range",
    unit: "mm",
    question: "What lift range do you need?",
    quickReplies: ["150mm", "300mm", "500mm"],
  },
  "hydraulic-lifting": {
    label: "Stroke length",
    unit: "mm",
    question: "What stroke length do you need?",
    quickReplies: ["100mm", "150mm", "200mm"],
  },
  "hydraulic-puller-kits": {
    label: "Reach",
    unit: "mm",
    question: "What reach do you need?",
    quickReplies: ["150mm", "200mm", "300mm"],
  },
  "hydraulic-lifting-cylinders": {
    label: "Stroke length",
    unit: "mm",
    question: "What stroke length do you need?",
    quickReplies: ["50mm", "100mm", "150mm"],
  },
  "chain-lifting-slings": {
    label: "Sling length",
    unit: "m",
    question: "What sling length do you need?",
    quickReplies: ["1 metre", "2 metres", "3 metres"],
  },
  "lifting-clamps": {
    label: "Jaw opening",
    unit: "mm",
    question: "What jaw opening range do you need?",
    quickReplies: ["25mm", "40mm", "60mm"],
  },
  "electric-winches": {
    label: "Pulling distance",
    unit: "m",
    question: "What cable / pulling length do you need?",
    quickReplies: ["10 metres", "20 metres", "30 metres"],
  },
};
