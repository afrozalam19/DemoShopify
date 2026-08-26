"use client";

import { useEffect, useRef, useState } from "react";
import { ChatBubble } from "@/components/ai/ChatBubble";
import { ChatInput } from "@/components/ai/ChatInput";
import { QuickReplies } from "@/components/ai/QuickReplies";
import { RecommendedProductCard } from "@/components/ai/RecommendedProductCard";
import { RequirementSummaryBar } from "@/components/ai/RequirementSummaryBar";
import { TypingIndicator } from "@/components/ai/TypingIndicator";
import { AIRecommendationPanel } from "@/components/compare/AIRecommendationPanel";
import { ComparisonTable } from "@/components/compare/ComparisonTable";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";
import { useInventory } from "@/context/InventoryContext";
import { useAISearchChat } from "@/hooks/useAISearchChat";

const MAX_COMPARE = 3;

export function AISearchClient({ initialCategory }: { initialCategory?: string }) {
  const { overrides: stockOverrides } = useInventory();
  const { messages, slots, matches, loading, start, sendMessage, reset, adviseOnAddToCart } = useAISearchChat(initialCategory);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function handleUserInput(text: string) {
    await sendMessage(text);
    setCompareIds([]);
    setShowComparison(false);
  }

  function toggleCompare(productId: string) {
    setCompareIds((prev) => {
      if (prev.includes(productId)) return prev.filter((id) => id !== productId);
      if (prev.length >= MAX_COMPARE) return prev;
      return [...prev, productId];
    });
  }

  function handleNewSearch() {
    setCompareIds([]);
    setShowComparison(false);
    reset();
  }

  const compareProducts = matches.filter((m) => compareIds.includes(m.product.id)).map((m) => m.product);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-navy">AI Search Assistant</h1>
        <Button variant="ghost" size="sm" onClick={handleNewSearch}>
          New Search
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <div className="flex h-[560px] flex-col rounded-2xl border border-navy-border/10 bg-white lg:sticky lg:top-20">
          <div className="flex items-center gap-2 border-b border-navy-border/10 px-4 py-3">
            <span className="h-2 w-2 rounded-full bg-success" />
            <p className="text-sm font-semibold text-navy">Lifting365 AI Assistant</p>
            <span className="ml-auto text-xs text-graphite-muted">Online</span>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((message, index) => (
              <div key={message.id} className="space-y-2">
                <ChatBubble message={message} />
                {message.role === "assistant" &&
                  message.quickReplies &&
                  index === messages.length - 1 &&
                  !loading && <QuickReplies options={message.quickReplies} onSelect={handleUserInput} />}
              </div>
            ))}
            {loading && <TypingIndicator />}
          </div>

          <ChatInput onSend={handleUserInput} disabled={loading} />
          <p className="px-4 pb-3 text-center text-[11px] text-graphite-muted">Powered by Lifting365 AI</p>
        </div>

        <div className="space-y-6">
          <RequirementSummaryBar slots={slots} />

          {matches.length === 0 && (
            <EmptyState
              title="Your recommendations will appear here"
              description="Answer a couple of quick questions in the chat and I'll show you the best matching products."
            />
          )}

          {loading && matches.length === 0 && messages.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-3">
              <ProductCardSkeleton />
              <ProductCardSkeleton />
              <ProductCardSkeleton />
            </div>
          )}

          {matches.length > 0 && (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-navy">Best Matches for You</h2>
                {compareIds.length >= 2 && (
                  <Button size="sm" variant="secondary" onClick={() => setShowComparison(true)}>
                    Compare Selected ({compareIds.length})
                  </Button>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                {matches.map((match) => (
                  <RecommendedProductCard
                    key={match.product.id}
                    match={match}
                    selected={compareIds.includes(match.product.id)}
                    onToggleCompare={toggleCompare}
                    onAddToCart={adviseOnAddToCart}
                  />
                ))}
              </div>
            </>
          )}

          {showComparison && compareProducts.length >= 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-navy">Product Comparison</h2>
                <Button size="sm" variant="ghost" onClick={() => setShowComparison(false)}>
                  Close
                </Button>
              </div>
              <ComparisonTable products={compareProducts} stockOverrides={stockOverrides} />
              <AIRecommendationPanel products={compareProducts} slots={slots} stockOverrides={stockOverrides} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
