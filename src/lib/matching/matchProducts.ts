import { getAllProducts } from "@/lib/data/products";
import { availabilityFromStock } from "@/lib/utils/stock";
import { MatchResult, Product, RequirementSlots } from "@/types";

/**
 * Deterministic, explainable scoring — never an opaque LLM ranking.
 * The LLM layer (see lib/ai) only ever interprets the customer; this
 * function is the single source of truth for which products are "correct".
 * Swap `getAllProducts()` for a live Shopify Storefront API query when the
 * real catalogue is connected — the scoring contract stays the same.
 */
export function matchProducts(
  slots: RequirementSlots,
  stockOverrides: Record<string, number> = {},
  limit = 3
): MatchResult[] {
  if (!slots.categorySlug) return [];

  const candidates = getAllProducts().filter((p) => p.category === slots.categorySlug);

  const scored = candidates.map((product) => {
    const liveStock = stockOverrides[product.id] ?? product.stockQuantity;
    const availability = availabilityFromStock(liveStock);
    const { score, reasons, unmet } = scoreProduct(product, slots, availability);
    return { product, score, reasons, unmet, availability, stockQuantity: liveStock };
  });

  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((result, index) => ({
    ...result,
    rank: index + 1,
  }));
}

function scoreProduct(
  product: Product,
  slots: RequirementSlots,
  availability: MatchResult["availability"]
): { score: number; reasons: string[]; unmet: string[] } {
  let score = 0;
  const reasons: string[] = [];
  const unmet: string[] = [];

  if (slots.capacityTon !== undefined) {
    if (product.capacityTon >= slots.capacityTon) {
      const overhead = product.capacityTon - slots.capacityTon;
      score += 40 - Math.min(overhead * 4, 15);
      reasons.push(
        overhead === 0
          ? `Exactly matches your ${slots.capacityTon} tonne capacity requirement`
          : `Rated for ${product.capacityTon} tonnes, comfortably covering your ${slots.capacityTon} tonne requirement`
      );
    } else {
      score -= 30;
      unmet.push(
        `Below your requested ${slots.capacityTon} tonne capacity (max ${product.capacityTon}t)`
      );
    }
  }

  if (slots.secondaryValue !== undefined && product.secondarySpec) {
    const { value, label, unit } = product.secondarySpec;
    if (value >= slots.secondaryValue) {
      const overhead = value - slots.secondaryValue;
      score += 25 - Math.min(overhead * (unit === "mm" ? 0.05 : 2), 10);
      reasons.push(
        overhead === 0
          ? `${label} matches your ${slots.secondaryValue}${unit} requirement`
          : `${value}${unit} ${label.toLowerCase()} covers your ${slots.secondaryValue}${unit} requirement`
      );
    } else {
      score -= 20;
      unmet.push(
        `${label} of ${value}${unit} is below your requested ${slots.secondaryValue}${unit}`
      );
    }
  }

  if (slots.application) {
    if (product.application.includes(slots.application) || product.application.includes("General")) {
      score += 15;
      reasons.push(`Well suited to ${slots.application.toLowerCase()} use`);
    } else {
      score -= 5;
    }
  }

  if (slots.environment) {
    if (product.environment === slots.environment || product.environment === "Both") {
      score += 10;
    } else {
      score -= 5;
      unmet.push(`Designed for ${product.environment.toLowerCase()} use, not ${slots.environment.toLowerCase()}`);
    }
  }

  if (slots.specialRequirement && slots.specialRequirement !== "None") {
    if (product.specialFeatures.includes(slots.specialRequirement)) {
      score += 15;
      reasons.push(`${slots.specialRequirement} build matches your special requirement`);
    }
  }

  if (slots.frequency === "Frequent") {
    if (product.effort === "Very Low" || product.effort === "Low") {
      score += 10;
      reasons.push(`Low operating effort — ideal for frequent use`);
    } else {
      score -= 5;
    }
  }

  if (slots.budgetMax !== undefined) {
    if (product.price <= slots.budgetMax) {
      score += 10;
      reasons.push(`Within your budget of £${slots.budgetMax}`);
    } else {
      score -= 15;
      unmet.push(`£${product.price.toFixed(2)} is above your £${slots.budgetMax} budget`);
    }
  }

  if (availability === "Out of Stock") {
    score -= 25;
    unmet.push("Currently out of stock");
  } else if (availability === "Low Stock") {
    score -= 3;
  }

  return { score, reasons: reasons.slice(0, 3), unmet };
}
