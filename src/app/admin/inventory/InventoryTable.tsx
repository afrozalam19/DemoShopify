"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProductImage } from "@/components/ui/ProductImage";
import { useInventory } from "@/context/InventoryContext";
import { useToast } from "@/context/ToastContext";
import { CATEGORIES } from "@/lib/data/categories";
import { getAllProducts } from "@/lib/data/products";
import { formatPrice } from "@/lib/utils/format";
import { availabilityFromStock } from "@/lib/utils/stock";

export function InventoryTable() {
  const { getStock, setStock, resetAll } = useInventory();
  const { showToast } = useToast();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const products = useMemo(() => {
    return getAllProducts().filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === "all" || p.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [search, categoryFilter]);

  return (
    <div className="mt-6">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products..."
          className="w-56 rounded-lg border border-navy-border/20 px-3 py-2 text-sm outline-none focus:border-orange"
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-lg border border-navy-border/20 px-3 py-2 text-sm outline-none focus:border-orange"
        >
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto"
          onClick={() => {
            resetAll();
            showToast("Inventory reset to demo defaults", "info");
          }}
        >
          Reset to demo defaults
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-navy-border/10 bg-white">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-navy-border/10 bg-surface-muted/60 text-left">
              <th className="px-4 py-3 font-medium text-graphite-muted">Product</th>
              <th className="px-4 py-3 font-medium text-graphite-muted">Category</th>
              <th className="px-4 py-3 font-medium text-graphite-muted">Price</th>
              <th className="px-4 py-3 font-medium text-graphite-muted">Stock</th>
              <th className="px-4 py-3 font-medium text-graphite-muted">Availability</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const category = CATEGORIES.find((c) => c.slug === product.category);
              const stock = getStock(product.id, product.stockQuantity);
              const availability = availabilityFromStock(stock);
              return (
                <tr key={product.id} className="border-b border-navy-border/10 last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <ProductImage iconFamily={category?.iconFamily ?? "hoist"} seedId={product.id} className="h-10 w-10 shrink-0" />
                      <span className="font-medium text-navy">{product.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-graphite-muted">{category?.name}</td>
                  <td className="px-4 py-3 text-graphite">{formatPrice(product.price)}</td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      min={0}
                      value={stock}
                      onChange={(e) => setStock(product.id, Number(e.target.value))}
                      className="w-20 rounded-lg border border-navy-border/20 px-2 py-1.5 text-sm outline-none focus:border-orange"
                      aria-label={`Stock quantity for ${product.name}`}
                    />
                  </td>
                  <td className="px-4 py-3">
                    {availability === "In Stock" && <Badge tone="success">In Stock</Badge>}
                    {availability === "Low Stock" && <Badge tone="warning">Low Stock</Badge>}
                    {availability === "Out of Stock" && <Badge tone="muted">Out of Stock</Badge>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
