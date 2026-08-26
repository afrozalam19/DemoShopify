"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { CATEGORIES } from "@/lib/data/categories";
import { CartDrawer } from "./CartDrawer";

export function Header() {
  const { itemCount, openCart } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-navy-border/10 bg-navy text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange text-white">
              <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none">
                <path d="M12 2v6M8 8h8l-2 4h-4L8 8Z" stroke="white" strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M12 12v3M9 20c0 2 1.3 3 3 3s3-1 3-3" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </span>
            <span className="text-lg">Lifting365</span>
          </Link>

          <nav className="hidden flex-1 items-center gap-6 text-sm text-white/80 md:flex">
            <Link href="/categories" className="hover:text-white">
              Categories
            </Link>
            <Link href="/ai-search" className="flex items-center gap-1.5 font-medium text-orange hover:text-orange-dark">
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor">
                <path d="M10 2a1 1 0 0 1 1 1v1.06a6 6 0 0 1 5 5V10a1 1 0 1 1-2 0V9.06a4 4 0 0 0-8 0V10a1 1 0 1 1-2 0V9.06a6 6 0 0 1 5-5V3a1 1 0 0 1 1-1Z" />
                <path d="M4 14a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-1Z" />
              </svg>
              AI Search
            </Link>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={openCart}
              className="relative flex h-10 w-10 items-center justify-center rounded-lg hover:bg-white/10"
              aria-label="Open cart"
            >
              <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none">
                <path
                  d="M3 5h2l1.2 8.4A2 2 0 0 0 8.2 15h6.1a2 2 0 0 0 2-1.7L17 7H5.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="8.5" cy="17.5" r="1.2" fill="currentColor" />
                <circle cx="14.5" cy="17.5" r="1.2" fill="currentColor" />
              </svg>
              {itemCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-orange text-[10px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </button>
            <button
              className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-white/10 md:hidden"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none">
                <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-white/10 px-4 py-3 md:hidden">
            <Link href="/categories" className="block py-2 text-sm text-white/80" onClick={() => setMenuOpen(false)}>
              Categories
            </Link>
            <Link
              href="/ai-search"
              className="block py-2 text-sm font-medium text-orange"
              onClick={() => setMenuOpen(false)}
            >
              AI Search
            </Link>
            <div className="mt-2 grid grid-cols-2 gap-1">
              {CATEGORIES.slice(0, 6).map((c) => (
                <Link
                  key={c.slug}
                  href={`/categories/${c.slug}`}
                  className="truncate rounded-lg px-2 py-1.5 text-xs text-white/70 hover:bg-white/10"
                  onClick={() => setMenuOpen(false)}
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>
      <CartDrawer />
    </>
  );
}
