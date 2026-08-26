"use client";

import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { getAllProducts } from "@/lib/data/products";

const STORAGE_KEY = "lifting365-demo-inventory-v1";

interface InventoryContextValue {
  /** Product id -> live stock quantity (only present once edited from the default). */
  overrides: Record<string, number>;
  getStock: (productId: string, baseline: number) => number;
  setStock: (productId: string, quantity: number) => void;
  resetStock: (productId: string) => void;
  resetAll: () => void;
}

const InventoryContext = createContext<InventoryContextValue | undefined>(undefined);

export function InventoryProvider({ children }: { children: ReactNode }) {
  const [overrides, setOverrides] = useState<Record<string, number>>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      // One-time hydration from a browser-only API unavailable during SSR —
      // not a derived-state anti-pattern.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setOverrides(JSON.parse(raw));
    } catch {
      // Corrupt or inaccessible storage — fall back to defaults.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
    } catch {
      // Ignore write failures (e.g. private browsing quota).
    }
  }, [overrides, hydrated]);

  const getStock = useCallback(
    (productId: string, baseline: number) => overrides[productId] ?? baseline,
    [overrides]
  );

  const setStock = useCallback((productId: string, quantity: number) => {
    setOverrides((prev) => ({ ...prev, [productId]: Math.max(0, Math.round(quantity)) }));
  }, []);

  const resetStock = useCallback((productId: string) => {
    setOverrides((prev) => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
  }, []);

  const resetAll = useCallback(() => setOverrides({}), []);

  return (
    <InventoryContext.Provider value={{ overrides, getStock, setStock, resetStock, resetAll }}>
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const ctx = useContext(InventoryContext);
  if (!ctx) throw new Error("useInventory must be used within InventoryProvider");
  return ctx;
}

/** Snapshot of every product's live stock, used to feed the AI matching engine. */
export function useLiveStockOverrides(): Record<string, number> {
  const { overrides } = useInventory();
  return overrides;
}

export function allProductIds(): string[] {
  return getAllProducts().map((p) => p.id);
}
