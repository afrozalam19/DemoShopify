import { availabilityFromStock } from "@/lib/utils/stock";
import { Product, RequirementSlots } from "@/types";

/**
 * Deterministic explanation, not a live LLM call — but written to read
 * like one. Only ever cites facts already present on the compared products.
 */
export function AIRecommendationPanel({
  products,
  slots,
  stockOverrides,
}: {
  products: Product[];
  slots: RequirementSlots;
  stockOverrides: Record<string, number>;
}) {
  const inStock = products.filter((p) => availabilityFromStock(stockOverrides[p.id] ?? p.stockQuantity) !== "Out of Stock");
  const cheapest = [...inStock].sort((a, b) => a.price - b.price)[0];
  const lowestEffort = [...inStock].sort((a, b) => effortRank(a.effort) - effortRank(b.effort))[0];
  const highestCapacity = [...products].sort((a, b) => b.capacityTon - a.capacityTon)[0];

  const notes: string[] = [];

  if (cheapest) {
    notes.push(`${cheapest.name} is the lower-cost option at ${money(cheapest.price)}.`);
  }
  if (lowestEffort && lowestEffort.effort !== "Medium" && lowestEffort.effort !== "High") {
    notes.push(
      `${lowestEffort.name} has the lowest operating effort (${lowestEffort.effort.toLowerCase()}), best for ${
        slots.frequency === "Frequent" ? "your frequent use" : "regular, repeated use"
      }.`
    );
  }
  if (highestCapacity.capacityTon > 0 && new Set(products.map((p) => p.capacityTon)).size > 1) {
    notes.push(`${highestCapacity.name} has the highest rated capacity at ${highestCapacity.capacityTon} tonnes.`);
  }

  return (
    <div className="rounded-2xl border border-navy-border/10 bg-surface-muted/40 p-5">
      <p className="text-sm font-semibold text-navy">AI Recommendation</p>
      {notes.length > 0 ? (
        <ul className="mt-2 space-y-1.5 text-sm text-graphite">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-graphite-muted">
          These products are closely matched — any of them will meet your stated requirements.
        </p>
      )}
    </div>
  );
}

function effortRank(effort: Product["effort"]) {
  return { "Very Low": 0, Low: 1, Medium: 2, High: 3 }[effort];
}

function money(amount: number) {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(amount);
}
