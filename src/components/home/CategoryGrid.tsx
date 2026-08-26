import Link from "next/link";
import { CATEGORIES } from "@/lib/data/categories";
import { ProductImage } from "../ui/ProductImage";

export function CategoryGrid() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="mb-6 flex items-end justify-between">
        <h2 className="text-2xl font-semibold tracking-tight text-navy">Shop by Category</h2>
        <Link href="/categories" className="text-sm font-medium text-orange hover:text-orange-dark">
          View all
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 md:grid-cols-8">
        {CATEGORIES.map((category) => (
          <Link
            key={category.slug}
            href={`/categories/${category.slug}`}
            className="group flex flex-col items-center gap-2 rounded-2xl border border-navy-border/10 bg-white p-3 text-center transition-shadow hover:shadow-md"
          >
            <ProductImage iconFamily={category.iconFamily} seedId={category.slug} className="aspect-square w-full" />
            <span className="text-xs font-medium text-graphite group-hover:text-navy">{category.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
