import Link from "next/link";
import { ProductImage } from "@/components/ui/ProductImage";
import { CATEGORIES } from "@/lib/data/categories";
import { getProductsByCategory } from "@/lib/data/products";

export const metadata = { title: "All Categories — Lifting365" };

export default function CategoriesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight text-navy">All Categories</h1>
      <p className="mt-2 text-graphite-muted">Browse our full lifting equipment range, or use AI Search to go straight to the right product.</p>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {CATEGORIES.map((category) => {
          const count = getProductsByCategory(category.slug).length;
          return (
            <Link
              key={category.slug}
              href={`/categories/${category.slug}`}
              className="group flex flex-col items-center gap-3 rounded-2xl border border-navy-border/10 bg-white p-5 text-center transition-shadow hover:shadow-md"
            >
              <ProductImage iconFamily={category.iconFamily} seedId={category.slug} className="aspect-square w-full" />
              <div>
                <p className="text-sm font-medium text-graphite group-hover:text-navy">{category.name}</p>
                <p className="text-xs text-graphite-muted">{count} products</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
