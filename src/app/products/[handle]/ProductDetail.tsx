"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge, DemoDataBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProductImage } from "@/components/ui/ProductImage";
import { useCart } from "@/context/CartContext";
import { useInventory } from "@/context/InventoryContext";
import { useToast } from "@/context/ToastContext";
import { CATEGORIES } from "@/lib/data/categories";
import { formatPrice, formatRating } from "@/lib/utils/format";
import { availabilityFromStock, stockLabel } from "@/lib/utils/stock";
import { Product } from "@/types";

export function ProductDetail({ product }: { product: Product }) {
  const { addItem, openCart } = useCart();
  const { getStock } = useInventory();
  const { showToast } = useToast();
  const [quantity, setQuantity] = useState(1);

  const category = CATEGORIES.find((c) => c.slug === product.category);
  const stock = getStock(product.id, product.stockQuantity);
  const availability = availabilityFromStock(stock);
  const outOfStock = availability === "Out of Stock";
  const label = stockLabel(stock);

  const specs: { label: string; value: string }[] = [
    { label: "Capacity", value: product.capacityTon > 0 ? `${product.capacityTon} Ton` : "N/A" },
    ...(product.secondarySpec
      ? [{ label: product.secondarySpec.label, value: `${product.secondarySpec.value}${product.secondarySpec.unit}` }]
      : []),
    { label: "Effort", value: product.effort },
    { label: "Weight", value: `${product.weightKg} kg` },
    { label: "Application", value: product.application.join(", ") },
    { label: "Environment", value: product.environment },
    { label: "Material", value: product.material },
    { label: "SKU", value: product.id.toUpperCase() },
    { label: "Stock on Hand", value: `${stock} units` },
    { label: "Availability", value: availability },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <p className="text-sm text-graphite-muted">
        <Link href="/categories" className="hover:underline">
          Home
        </Link>{" "}
        /{" "}
        <Link href={`/categories/${product.category}`} className="hover:underline">
          {category?.name}
        </Link>{" "}
        / {product.name}
      </p>

      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div className="flex flex-col gap-3">
          <ProductImage iconFamily={category?.iconFamily ?? "hoist"} seedId={product.id} className="aspect-square w-full" />
          <DemoDataBadge className="self-start" />
        </div>

        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-navy sm:text-3xl">{product.name}</h1>
          <div className="mt-2 flex items-center gap-2 text-sm">
            <span className="flex items-center gap-0.5 text-orange">
              {"★".repeat(Math.round(product.rating))}
              {"☆".repeat(5 - Math.round(product.rating))}
            </span>
            <span className="text-graphite-muted">
              {formatRating(product.rating)} ({product.reviewCount} reviews)
            </span>
          </div>

          <p className="mt-4 text-3xl font-semibold text-navy">{formatPrice(product.price)}</p>
          <div className="mt-2">
            <Badge tone={label.tone}>{label.text}</Badge>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-graphite">{product.description}</p>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex items-center rounded-xl border border-navy-border/20">
              <button
                className="flex h-11 w-11 items-center justify-center text-graphite hover:bg-surface-muted"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="w-10 text-center text-sm font-medium">{quantity}</span>
              <button
                className="flex h-11 w-11 items-center justify-center text-graphite hover:bg-surface-muted"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
            <Button
              size="lg"
              disabled={outOfStock}
              onClick={() => {
                addItem(product, quantity);
                showToast(`${product.name} added to cart`);
              }}
            >
              Add to Cart
            </Button>
            <Button
              variant="secondary"
              size="lg"
              disabled={outOfStock}
              onClick={() => {
                addItem(product, quantity);
                openCart();
              }}
            >
              Buy Now
            </Button>
          </div>

          <dl className="mt-8 divide-y divide-navy-border/10 rounded-2xl border border-navy-border/10">
            {specs.map((spec) => (
              <div key={spec.label} className="flex justify-between px-4 py-3 text-sm">
                <dt className="text-graphite-muted">{spec.label}</dt>
                <dd className="font-medium text-navy">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
