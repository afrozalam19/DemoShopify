"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { CATEGORIES } from "@/lib/data/categories";
import { formatPrice } from "@/lib/utils/format";
import { stockLabel } from "@/lib/utils/stock";
import { MatchResult } from "@/types";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { ProductImage } from "../ui/ProductImage";

export function RecommendedProductCard({
  match,
  selected,
  onToggleCompare,
  onAddToCart,
}: {
  match: MatchResult;
  selected: boolean;
  onToggleCompare: (productId: string) => void;
  /** Called after the item is added to cart — lets the caller have the assistant react to the choice. */
  onAddToCart?: (match: MatchResult) => void;
}) {
  const { addItem } = useCart();
  const { showToast } = useToast();
  const { product, rank, reasons, unmet, availability, stockQuantity } = match;
  const iconFamily = CATEGORIES.find((c) => c.slug === product.category)?.iconFamily ?? "hoist";
  const outOfStock = availability === "Out of Stock";
  const label = stockLabel(stockQuantity);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, delay: rank * 0.05 }}>
      <Card className={`flex h-full flex-col p-4 ${rank === 1 ? "ring-2 ring-orange" : ""}`}>
        <div className="flex items-center justify-between">
          <Badge tone={rank === 1 ? "orange" : "navy"}>{rank === 1 ? "Best Match" : `#${rank} Match`}</Badge>
          <label className="flex items-center gap-1.5 text-xs text-graphite-muted">
            <input
              type="checkbox"
              checked={selected}
              onChange={() => onToggleCompare(product.id)}
              className="h-3.5 w-3.5 accent-orange"
            />
            Compare
          </label>
        </div>

        <Link href={`/products/${product.handle}`} className="mt-3 block">
          <ProductImage iconFamily={iconFamily} seedId={product.id} className="h-36 w-full" />
        </Link>

        <Link href={`/products/${product.handle}`} className="mt-3 text-sm font-semibold text-navy hover:underline">
          {product.name}
        </Link>

        <p className="mt-1 text-xs text-graphite-muted">
          {product.capacityTon > 0 ? `Capacity: ${product.capacityTon}T` : ""}
          {product.secondarySpec ? ` · ${product.secondarySpec.label}: ${product.secondarySpec.value}${product.secondarySpec.unit}` : ""}
        </p>

        <p className="mt-2 text-xl font-semibold text-navy">{formatPrice(product.price)}</p>
        <div className="mt-1">
          <Badge tone={label.tone}>{label.text}</Badge>
        </div>

        {reasons.length > 0 && (
          <ul className="mt-3 space-y-1 text-xs text-graphite">
            {reasons.map((reason) => (
              <li key={reason} className="flex gap-1.5">
                <span className="text-success">✓</span> {reason}
              </li>
            ))}
          </ul>
        )}

        {unmet.length > 0 && (
          <ul className="mt-2 space-y-1 text-xs text-graphite-muted">
            {unmet.map((item) => (
              <li key={item} className="flex gap-1.5">
                <span>–</span> {item}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex gap-2 pt-4">
          <Link href={`/products/${product.handle}`} className="flex-1">
            <Button variant="secondary" size="sm" className="w-full">
              View Product
            </Button>
          </Link>
          <Button
            size="sm"
            className="flex-1"
            disabled={outOfStock}
            onClick={() => {
              addItem(product);
              showToast(`${product.name} added to cart`);
              onAddToCart?.(match);
            }}
          >
            Add to Cart
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}
