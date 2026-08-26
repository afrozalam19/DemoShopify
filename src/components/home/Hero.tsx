import Link from "next/link";
import { Button } from "../ui/Button";
import { ProductImage } from "../ui/ProductImage";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:items-center md:py-24">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-orange">
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor">
              <path d="M8 0a1 1 0 0 1 1 1v.9a5 5 0 0 1 4 4V7a1 1 0 1 1-2 0v-.1a3 3 0 0 0-6 0V7a1 1 0 1 1-2 0v-1.1a5 5 0 0 1 4-4V1a1 1 0 0 1 1-1Z" />
            </svg>
            AI Powered
          </span>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
            Find the Right Lifting Equipment with AI
          </h1>
          <p className="mt-4 max-w-lg text-white/70">
            Tell us what you need in your own words. Our AI assistant will understand your
            requirements and help you find the right product.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/ai-search">
              <Button size="lg">Start AI Search</Button>
            </Link>
            <Link href="/categories">
              <Button variant="secondary" size="lg" className="border-white/30 text-white hover:bg-white/10">
                Browse Products
              </Button>
            </Link>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-sm">
          <ProductImage iconFamily="hoist" seedId="hero" className="aspect-square w-full !bg-white/5" />
        </div>
      </div>
    </section>
  );
}
