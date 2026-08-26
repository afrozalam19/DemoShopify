"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { useAISearchChat } from "@/hooks/useAISearchChat";
import { CATEGORIES } from "@/lib/data/categories";
import { formatPrice } from "@/lib/utils/format";
import { stockLabel } from "@/lib/utils/stock";
import { MatchResult } from "@/types";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { ProductImage } from "../ui/ProductImage";
import { ChatBubble } from "./ChatBubble";
import { ChatInput } from "./ChatInput";
import { QuickReplies } from "./QuickReplies";
import { TypingIndicator } from "./TypingIndicator";

export function FloatingAIWidget() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const { messages, matches, loading, start, sendMessage, reset, adviseOnAddToCart } = useAISearchChat();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) void start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading, matches]);

  // The full /ai-search page already is this experience — avoid showing it twice.
  if (pathname === "/ai-search") return null;

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-x-4 bottom-24 z-40 flex max-h-[70vh] flex-col overflow-hidden rounded-2xl border border-navy-border/10 bg-white shadow-2xl sm:inset-x-auto sm:right-6 sm:bottom-24 sm:w-[380px]"
            role="dialog"
            aria-label="Lifting365 AI Assistant"
          >
            <div className="flex items-center gap-2 bg-navy px-4 py-3 text-white">
              <span className="h-2 w-2 rounded-full bg-success" />
              <p className="text-sm font-semibold">Lifting365 AI Assistant</p>
              <span className="ml-auto text-xs text-white/60">Online</span>
              <button
                onClick={() => setIsOpen(false)}
                aria-label="Close AI assistant"
                className="ml-1 flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white/10"
              >
                <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none">
                  <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.map((message, index) => (
                <div key={message.id} className="space-y-2">
                  <ChatBubble message={message} />
                  {message.role === "assistant" &&
                    message.quickReplies &&
                    index === messages.length - 1 &&
                    !loading && <QuickReplies options={message.quickReplies} onSelect={sendMessage} />}
                </div>
              ))}
              {loading && <TypingIndicator />}

              {matches.length > 0 && (
                <div className="space-y-2 pt-1">
                  <p className="text-xs font-semibold text-graphite-muted">Best Matches for You</p>
                  {matches.map((match) => (
                    <MiniRecommendationCard key={match.product.id} match={match} onAddToCart={adviseOnAddToCart} />
                  ))}
                  <Link
                    href="/ai-search"
                    className="block rounded-lg border border-orange/30 bg-orange/5 px-3 py-2 text-center text-xs font-medium text-orange-dark hover:bg-orange/10"
                  >
                    Open full search &amp; compare products
                  </Link>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-navy-border/10 px-4 py-1.5">
              <p className="text-[11px] text-graphite-muted">Powered by Lifting365 AI</p>
              {messages.length > 0 && (
                <button
                  onClick={reset}
                  className="text-[11px] font-medium text-graphite-muted underline-offset-2 hover:text-orange hover:underline"
                >
                  New Search
                </button>
              )}
            </div>
            <ChatInput onSend={sendMessage} disabled={loading} />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        initial={false}
        animate={{ rotate: isOpen ? 90 : 0 }}
        onClick={() => setIsOpen((v) => !v)}
        aria-label={isOpen ? "Close AI assistant" : "Open Lifting365 AI assistant"}
        aria-expanded={isOpen}
        className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-orange text-white shadow-lg shadow-orange/30 transition-colors hover:bg-orange-dark"
      >
        {isOpen ? (
          <svg viewBox="0 0 20 20" className="h-6 w-6" fill="none">
            <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        ) : (
          <>
            <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-orange/50" />
            <svg viewBox="0 0 20 20" className="h-6 w-6" fill="currentColor">
              <path d="M10 2a1 1 0 0 1 1 1v1.06a6 6 0 0 1 5 5V10a1 1 0 1 1-2 0V9.06a4 4 0 0 0-8 0V10a1 1 0 1 1-2 0V9.06a6 6 0 0 1 5-5V3a1 1 0 0 1 1-1Z" />
              <path d="M4 14a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-1Z" />
            </svg>
          </>
        )}
      </motion.button>
    </>
  );
}

function MiniRecommendationCard({ match, onAddToCart }: { match: MatchResult; onAddToCart: (match: MatchResult) => void }) {
  const { addItem } = useCart();
  const { showToast } = useToast();
  const { product, rank, stockQuantity, availability } = match;
  const iconFamily = CATEGORIES.find((c) => c.slug === product.category)?.iconFamily ?? "hoist";
  const label = stockLabel(stockQuantity);
  const outOfStock = availability === "Out of Stock";

  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-navy-border/10 p-2">
      <ProductImage iconFamily={iconFamily} seedId={product.id} className="h-12 w-12 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          {rank === 1 && <Badge tone="orange">Best</Badge>}
          <Link href={`/products/${product.handle}`} className="truncate text-xs font-semibold text-navy hover:underline">
            {product.name}
          </Link>
        </div>
        <p className="text-xs text-graphite-muted">
          {formatPrice(product.price)} · {label.text}
        </p>
      </div>
      <Button
        size="sm"
        className="!h-8 shrink-0 !px-2.5 !text-xs"
        disabled={outOfStock}
        onClick={() => {
          addItem(product);
          showToast(`${product.name} added to cart`);
          onAddToCart(match);
        }}
      >
        Add
      </Button>
    </div>
  );
}
