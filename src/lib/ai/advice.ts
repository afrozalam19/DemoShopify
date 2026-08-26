import { MatchResult } from "@/types";

/**
 * What a knowledgeable shopkeeper would say the moment a customer picks
 * something up — not a generic "thanks", a real opinion on whether it's a
 * good fit for what they told the assistant. Purely templated over the
 * scoring engine's already-verified reasons/unmet/rank — no LLM call, no
 * new facts, so it's instant and never invents anything.
 */
export function adviseOnChoice(chosen: MatchResult, allMatches: MatchResult[]): string {
  const best = allMatches[0];
  const topReason = chosen.reasons[0];

  if (chosen.rank === 1) {
    return topReason
      ? `Good choice — that's your best match. ${topReason}.`
      : "Good choice — that's the best match for what you described.";
  }

  if (chosen.unmet.length > 0) {
    const caveat = chosen.unmet[0];
    const caveatLower = caveat.charAt(0).toLowerCase() + caveat.slice(1);
    return best && best.product.id !== chosen.product.id
      ? `That'll work — one thing to flag: ${caveatLower}. Everything else fits. If you'd rather have the closest all-round match, the ${best.product.name} came out on top.`
      : `That'll work — one thing to flag: ${caveatLower}. Everything else fits what you need.`;
  }

  if (best && best.product.id !== chosen.product.id) {
    return topReason
      ? `Solid pick — ${topReason.toLowerCase()}. The ${best.product.name} was ranked as your closest overall match, if you want to compare.`
      : `Solid pick for what you need. The ${best.product.name} was ranked as your closest overall match, if you want to compare.`;
  }

  return topReason
    ? `Good choice — ${topReason.toLowerCase()}.`
    : "Good choice for what you described.";
}
