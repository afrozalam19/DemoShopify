"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { CATEGORIES } from "@/lib/data/categories";
import { formatPrice } from "@/lib/utils/format";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { EmptyState } from "../ui/EmptyState";
import { ProductImage } from "../ui/ProductImage";

export function CartDrawer() {
  const { lines, isOpen, closeCart, subtotal, updateQuantity, removeItem } = useCart();
  const { showToast } = useToast();
  const [checkingOut, setCheckingOut] = useState(false);

  function iconFor(categorySlug: string) {
    return CATEGORIES.find((c) => c.slug === categorySlug)?.iconFamily ?? "hoist";
  }

  function handleCheckout() {
    setCheckingOut(true);
    setTimeout(() => {
      setCheckingOut(false);
      showToast("Demo mode — in production this hands off to Shopify checkout.", "info");
    }, 700);
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-navy/40 backdrop-blur-sm"
            onClick={closeCart}
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
            role="dialog"
            aria-label="Shopping cart"
          >
            <div className="flex items-center justify-between border-b border-navy-border/10 px-5 py-4">
              <h2 className="text-base font-semibold text-navy">Your Cart</h2>
              <button
                onClick={closeCart}
                aria-label="Close cart"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-graphite-muted hover:bg-surface-muted"
              >
                <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none">
                  <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {lines.length === 0 ? (
                <EmptyState title="Your cart is empty" description="Products you add will appear here." />
              ) : (
                <ul className="flex flex-col gap-4">
                  {lines.map((line) => (
                    <li key={line.product.id} className="flex gap-3">
                      <ProductImage iconFamily={iconFor(line.product.category)} seedId={line.product.id} className="h-16 w-16 shrink-0" />
                      <div className="flex flex-1 flex-col gap-1">
                        <p className="text-sm font-medium text-navy">{line.product.name}</p>
                        <p className="text-xs text-graphite-muted">{formatPrice(line.product.price)} each</p>
                        <div className="mt-1 flex items-center gap-2">
                          <div className="flex items-center rounded-lg border border-navy-border/20">
                            <button
                              className="flex h-7 w-7 items-center justify-center text-graphite hover:bg-surface-muted"
                              onClick={() => updateQuantity(line.product.id, line.quantity - 1)}
                              aria-label={`Decrease quantity of ${line.product.name}`}
                            >
                              −
                            </button>
                            <span className="w-6 text-center text-sm">{line.quantity}</span>
                            <button
                              className="flex h-7 w-7 items-center justify-center text-graphite hover:bg-surface-muted"
                              onClick={() => updateQuantity(line.product.id, line.quantity + 1)}
                              aria-label={`Increase quantity of ${line.product.name}`}
                            >
                              +
                            </button>
                          </div>
                          <button
                            className="text-xs text-graphite-muted underline-offset-2 hover:underline"
                            onClick={() => removeItem(line.product.id)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      <p className="text-sm font-semibold text-navy">
                        {formatPrice(line.product.price * line.quantity)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {lines.length > 0 && (
              <div className="border-t border-navy-border/10 px-5 py-4">
                <div className="mb-3 flex items-center justify-between text-sm">
                  <span className="text-graphite-muted">Subtotal</span>
                  <span className="text-base font-semibold text-navy">{formatPrice(subtotal)}</span>
                </div>
                <Button className="w-full" size="lg" loading={checkingOut} onClick={handleCheckout}>
                  Checkout
                </Button>
                <div className="mt-2 flex justify-center">
                  <Badge tone="warning">Demo checkout — not a real order</Badge>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
