"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useInventory } from "@/context/InventoryContext";
import { useToast } from "@/context/ToastContext";
import { CATEGORIES } from "@/lib/data/categories";
import { formatPrice } from "@/lib/utils/format";
import { availabilityFromStock, stockLabel } from "@/lib/utils/stock";
import { Product } from "@/types";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { ProductImage } from "../ui/ProductImage";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { getStock } = useInventory();
  const { showToast } = useToast();

  const iconFamily = CATEGORIES.find((c) => c.slug === product.category)?.iconFamily ?? "hoist";
  const stock = getStock(product.id, product.stockQuantity);
  const availability = availabilityFromStock(stock);
  const outOfStock = availability === "Out of Stock";
  const label = stockLabel(stock);

  return (
    <Card className="flex flex-col overflow-hidden p-4">
      <Link href={`/products/${product.handle}`} className="block">
        <ProductImage iconFamily={iconFamily} seedId={product.id} className="h-40 w-full" />
      </Link>
      <div className="mt-3 flex flex-1 flex-col gap-1.5">
        <Link href={`/products/${product.handle}`} className="text-sm font-semibold text-navy hover:underline">
          {product.name}
        </Link>
        <p className="text-xs text-graphite-muted">
          {product.capacityTon > 0 ? `${product.capacityTon} Ton` : ""}
          {product.secondarySpec ? ` · ${product.secondarySpec.label}: ${product.secondarySpec.value}${product.secondarySpec.unit}` : ""}
        </p>
        <div className="flex items-center gap-2 pt-0.5">
          <Badge tone={label.tone}>{label.text}</Badge>
        </div>
        <p className="mt-1 text-lg font-semibold text-navy">{formatPrice(product.price)}</p>
      </div>
      <div className="mt-3 flex gap-2">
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
          }}
        >
          Add to Cart
        </Button>
      </div>
    </Card>
  );
}
