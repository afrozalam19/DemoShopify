import { Availability } from "@/types";

export const LOW_STOCK_THRESHOLD = 5;

export function availabilityFromStock(quantity: number): Availability {
  if (quantity <= 0) return "Out of Stock";
  if (quantity < LOW_STOCK_THRESHOLD) return "Low Stock";
  return "In Stock";
}

/** A single, always-quantity-visible stock label for product cards and detail pages. */
export function stockLabel(quantity: number): { text: string; tone: "success" | "warning" | "muted" } {
  const availability = availabilityFromStock(quantity);
  if (availability === "Out of Stock") return { text: "Out of Stock", tone: "muted" };
  if (availability === "Low Stock") return { text: `Low Stock — ${quantity} left`, tone: "warning" };
  return { text: `In Stock — ${quantity} available`, tone: "success" };
}
