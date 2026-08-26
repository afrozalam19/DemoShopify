import { NextRequest, NextResponse } from "next/server";
import { advanceConversation, greeting, nextQuestion } from "@/lib/ai/conversation";
import { categoryLabel } from "@/lib/ai/parseMessage";
import { CATEGORY_SLUGS, CategorySlug } from "@/lib/data/categories";
import { matchProducts } from "@/lib/matching/matchProducts";
import { RequirementSlots } from "@/types";

/**
 * Server-side AI search endpoint. Understanding the customer's free text is
 * handled by lib/ai/conversation.ts, which uses an LLM provider when one is
 * configured (see lib/ai/llm — OpenAI > Groq > Gemini, first configured key
 * wins) and otherwise falls back to a deterministic regex parser. Either
 * way, matching stays deterministic against verified product/stock data —
 * the LLM only ever interprets the customer, never the product facts.
 */
export async function POST(req: NextRequest) {
  let body: {
    message?: string;
    slots?: RequirementSlots;
    stockOverrides?: Record<string, number>;
    initialCategory?: string;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const stockOverrides = body.stockOverrides ?? {};

  if (!body.message) {
    const validCategory = CATEGORY_SLUGS.includes(body.initialCategory as CategorySlug)
      ? (body.initialCategory as CategorySlug)
      : undefined;

    const slots: RequirementSlots = validCategory
      ? { categorySlug: validCategory, categoryLabel: categoryLabel(validCategory) }
      : {};

    const turn = validCategory ? nextQuestion(slots) : greeting();
    return NextResponse.json({ slots, turn, matches: [] });
  }

  if (typeof body.message !== "string" || body.message.length > 500) {
    return NextResponse.json({ error: "message must be a string up to 500 characters" }, { status: 400 });
  }

  const currentSlots = body.slots ?? {};
  const { slots, turn } = await advanceConversation(body.message, currentSlots, stockOverrides);
  const matches = turn.done ? matchProducts(slots, stockOverrides) : [];

  return NextResponse.json({ slots, turn, matches });
}
