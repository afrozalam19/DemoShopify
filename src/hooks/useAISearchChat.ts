"use client";

import { useRef, useState } from "react";
import { useInventory } from "@/context/InventoryContext";
import { adviseOnChoice } from "@/lib/ai/advice";
import { ChatMessage, MatchResult, RequirementSlots } from "@/types";

interface AISearchResponse {
  slots: RequirementSlots;
  turn: { text: string; quickReplies?: string[]; done: boolean };
  matches: MatchResult[];
}

/**
 * Shared conversation/session logic for the AI assistant — used by both the
 * full /ai-search page and the site-wide floating widget so they never
 * duplicate the fetch/state-machine glue, only their own layout.
 */
export function useAISearchChat(initialCategory?: string) {
  const { overrides: stockOverrides } = useInventory();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [slots, setSlots] = useState<RequirementSlots>({});
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const startedRef = useRef(false);

  function pushAssistantMessage(text: string, quickReplies?: string[]) {
    setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: "assistant", text, quickReplies }]);
  }

  function pushUserMessage(text: string) {
    setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: "user", text }]);
  }

  async function callApi(body: { message?: string; slots?: RequirementSlots; initialCategory?: string }) {
    try {
      const res = await fetch("/api/ai-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, stockOverrides }),
      });
      if (!res.ok) throw new Error("AI search request failed");
      return (await res.json()) as AISearchResponse;
    } catch {
      pushAssistantMessage("Sorry, something went wrong reaching the assistant. Please try again.");
      return null;
    }
  }

  async function start() {
    if (startedRef.current) return;
    startedRef.current = true;
    setLoading(true);
    const res = await callApi({ initialCategory });
    setLoading(false);
    if (!res) return;
    setSlots(res.slots);
    pushAssistantMessage(res.turn.text, res.turn.quickReplies);
  }

  async function sendMessage(text: string) {
    if (text === "Something else") {
      pushUserMessage(text);
      pushAssistantMessage("No problem — just tell me what kind of lifting equipment you need.");
      return;
    }

    pushUserMessage(text);
    setLoading(true);
    const res = await callApi({ message: text, slots });
    setLoading(false);
    if (!res) return;

    setSlots(res.slots);
    pushAssistantMessage(res.turn.text, res.turn.quickReplies);
    if (res.matches.length > 0) setMatches(res.matches);
  }

  function reset() {
    setMessages([]);
    setSlots({});
    setMatches([]);
    startedRef.current = false;
    void start();
  }

  /** Called the moment a customer adds a recommended product to cart — the assistant reacts like a real shopkeeper would. */
  function adviseOnAddToCart(chosen: MatchResult) {
    pushAssistantMessage(adviseOnChoice(chosen, matches));
  }

  return { messages, slots, matches, loading, start, sendMessage, reset, adviseOnAddToCart };
}
