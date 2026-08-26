import { formatPrice } from "@/lib/utils/format";
import { availabilityFromStock } from "@/lib/utils/stock";
import { Product } from "@/types";

export function ComparisonTable({
  products,
  stockOverrides,
}: {
  products: Product[];
  stockOverrides: Record<string, number>;
}) {
  const rows: { label: string; values: string[] }[] = [
    { label: "Price", values: products.map((p) => formatPrice(p.price)) },
    { label: "Capacity", values: products.map((p) => (p.capacityTon > 0 ? `${p.capacityTon} Ton` : "N/A")) },
    {
      label: products[0]?.secondarySpec?.label ?? "Size",
      values: products.map((p) => (p.secondarySpec ? `${p.secondarySpec.value}${p.secondarySpec.unit}` : "N/A")),
    },
    { label: "Effort", values: products.map((p) => p.effort) },
    { label: "Weight", values: products.map((p) => `${p.weightKg} kg`) },
    { label: "Application", values: products.map((p) => p.application.join(", ")) },
    { label: "Environment", values: products.map((p) => p.environment) },
    { label: "Material", values: products.map((p) => p.material) },
    {
      label: "Availability",
      values: products.map((p) => availabilityFromStock(stockOverrides[p.id] ?? p.stockQuantity)),
    },
  ];

  function isDifferent(values: string[]) {
    return new Set(values).size > 1;
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-navy-border/10 bg-white">
      <table className="w-full min-w-[560px] text-sm">
        <thead>
          <tr className="border-b border-navy-border/10 bg-surface-muted/60 text-left">
            <th className="sticky left-0 bg-surface-muted/60 px-4 py-3 font-medium text-graphite-muted">Spec</th>
            {products.map((p) => (
              <th key={p.id} className="px-4 py-3 font-semibold text-navy">
                {p.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-navy-border/10 last:border-0">
              <th className="sticky left-0 bg-white px-4 py-3 text-left font-medium text-graphite-muted">
                {row.label}
              </th>
              {row.values.map((value, i) => (
                <td
                  key={i}
                  className={`px-4 py-3 ${isDifferent(row.values) ? "font-semibold text-navy" : "text-graphite"}`}
                >
                  {value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
