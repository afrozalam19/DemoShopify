import Link from "next/link";
import { CATEGORIES } from "@/lib/data/categories";

export function Footer() {
  return (
    <footer className="border-t border-navy-border/10 bg-navy text-white/70">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div>
          <p className="text-lg font-semibold text-white">Lifting365</p>
          <p className="mt-2 max-w-xs text-sm">
            UK lifting equipment and material-handling supplier. This site is an AI product-search
            proof of concept.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Categories</p>
          <ul className="mt-3 space-y-2 text-sm">
            {CATEGORIES.slice(0, 6).map((c) => (
              <li key={c.slug}>
                <Link href={`/categories/${c.slug}`} className="hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Shop</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/categories" className="hover:text-white">
                All Categories
              </Link>
            </li>
            <li>
              <Link href="/ai-search" className="hover:text-white">
                AI Search
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Demo</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/admin/inventory" className="hover:text-white">
                Inventory Admin (Demo)
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-xs sm:px-6">
        Lifting365 AI Search — Proof of Concept. All product data on this site is demo data only.
      </div>
    </footer>
  );
}
