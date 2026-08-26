"use client";

import { ReactNode } from "react";
import { CartProvider } from "@/context/CartContext";
import { InventoryProvider } from "@/context/InventoryContext";
import { ToastProvider } from "@/context/ToastContext";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <InventoryProvider>
      <CartProvider>
        <ToastProvider>{children}</ToastProvider>
      </CartProvider>
    </InventoryProvider>
  );
}
