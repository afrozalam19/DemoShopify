# Lifting365 — AI Product Search (POC)

A premium AI-powered product-selection experience for **Lifting365**, a UK
lifting-equipment and material-handling supplier. Built from
`Lifting365_AI_Search_Phase_by_Phase_Master_Prompt-1.pdf` and the supplied
Shopify screenshot, then extended to cover every category from the brief
(not just the Manual Chain Hoist proof-of-concept) with stock-aware
recommendations and a lightweight inventory admin.

**Everything is demo data.** No real Shopify store, catalogue, prices, or
stock levels are connected. Every screen that shows product data carries a
"Demo data" label — see `src/lib/data/products.ts`.

## Stack

Next.js (App Router) + TypeScript + Tailwind CSS v4 + Framer Motion.
No external database — state lives in React context, persisted to
`localStorage` per browser (cart, and the inventory admin's stock overrides).

## Running it

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

## How the AI search works

Understanding the customer and deciding what to recommend are deliberately
separate:

- `src/lib/ai/llm/` — optional LLM layer for understanding free text (typos,
  corrections, unusual phrasing). Copy `.env.example` to `.env.local` and add
  a free key to turn it on:
  - **No keys set** → runs entirely on the deterministic regex parser below.
    Zero cost, zero external calls, always works.
  - **Groq / Gemini** (free tiers, get a key in seconds — see `.env.example`)
    → used for the demo.
  - **OpenAI** → the intended production provider. Set `OPENAI_API_KEY` any
    time and it automatically takes priority over Groq/Gemini — no code
    changes needed.
  - If every configured provider fails (bad key, rate limit, timeout), the
    assistant transparently falls back to the regex parser for that message.
    It never stops working.
- `src/lib/ai/parseMessage.ts` — the deterministic fallback/default: extracts
  category, capacity, a category-specific second dimension (lift height / jaw
  opening / sling length / etc.), application, environment, frequency,
  special requirements and budget from free text with regex.
- `src/lib/ai/conversation.ts` — a slot-filling state machine that asks only
  for what's still missing, in the order described in the build prompt. This
  logic is the same regardless of which understanding layer filled the slots.
- `src/lib/matching/matchProducts.ts` — scores and ranks the verified demo
  catalogue explainably (never an opaque LLM ranking); live stock always wins.
  **The LLM never sees or influences this step** — it only ever extracts what
  the customer said, never product facts or rankings.
- `src/app/api/ai-search/route.ts` — the server-side endpoint the UI calls.
  API keys are read here (server-only env vars) and never reach client code.

## Inventory admin (demo)

`/admin/inventory` lets you edit stock quantities. There is **no
authentication** — it's a POC, not production. Changes save to
`localStorage` only (per browser) and immediately affect what the AI
assistant recommends (drop a product to 0 stock and re-run a search to see
it deprioritised and marked "Out of Stock").

## Extending to a real Shopify store

1. Replace `src/lib/data/products.ts` with a Shopify Storefront API query
   (GraphQL), keeping the `Product` shape in `src/types/index.ts` or adapting
   the matching engine to the real schema.
2. Replace the inventory admin's `localStorage` overrides with real Shopify
   inventory levels (Storefront/Admin API).
3. Set `OPENAI_API_KEY` (see `.env.example`) — it automatically becomes the
   priority provider over the free Groq/Gemini demo keys, no code changes.
4. Point "Add to Cart" / "Checkout" (`src/context/CartContext.tsx`,
   `src/components/layout/CartDrawer.tsx`) at the real Shopify cart/checkout
   flow instead of the demo drawer.
