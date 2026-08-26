import { SECONDARY_QUESTION_CONFIG } from "@/lib/data/categories";
import { matchProducts } from "@/lib/matching/matchProducts";
import { RequirementSlots } from "@/types";
import {
  answerInProgressQuestion,
  answerQuestionWithLLM,
  extractSlotsWithLLM,
  hasConfiguredLLMProvider,
  localizeReply,
} from "./llm";
import { parseMessage } from "./parseMessage";

export interface AssistantTurn {
  text: string;
  quickReplies?: string[];
  done: boolean;
}

export const INITIAL_SLOTS: RequirementSlots = {};

const POPULAR_CATEGORY_REPLIES = [
  "Manual Chain Hoist",
  "Electric Chain Hoist",
  "Lifting Jack",
  "Chain Sling",
  "Electric Winch",
  "Something else",
];

const GREETINGS = [
  "Hi, I'm your Lifting365 product assistant. Tell me what you need in your own words — I can help across our full lifting equipment range.",
  "Hello! I'm here to help you find the right lifting equipment. Just describe what you need, in your own words.",
  "Hi there — I'm the Lifting365 assistant. Tell me what job you're lifting for and I'll point you at the right product.",
];

function pickRandom<T>(options: T[]): T {
  return options[Math.floor(Math.random() * options.length)];
}

export function greeting(): AssistantTurn {
  return { text: pickRandom(GREETINGS), done: false };
}

/**
 * Applies a user's free-text reply to the current requirement slots and
 * decides the assistant's next turn.
 *
 * Understanding the customer (this function) and deciding what to ask next
 * (nextQuestion, below) are kept separate: when an LLM provider is
 * configured (see lib/ai/llm), it improves free-text understanding — typos,
 * corrections, unusual phrasing — but never decides conversation flow or
 * product facts. If no provider is configured, or every configured provider
 * fails, the deterministic regex parser (lib/ai/parseMessage.ts) takes over
 * so the assistant always keeps working.
 */
export async function advanceConversation(
  userText: string,
  slots: RequirementSlots,
  stockOverrides: Record<string, number> = {}
): Promise<{ slots: RequirementSlots; turn: AssistantTurn }> {
  let extracted: Partial<RequirementSlots>;

  if (hasConfiguredLLMProvider()) {
    const { slots: llmSlots, providerUsed } = await extractSlotsWithLLM(userText, slots);
    extracted = providerUsed ? llmSlots : parseMessage(userText, slots.categorySlug);
  } else {
    extracted = parseMessage(userText, slots.categorySlug);
  }

  const merged: RequirementSlots = { ...slots, ...extracted };
  // Acknowledge only what's genuinely new this turn — an LLM provider will
  // sometimes echo back fields it was already told about (e.g. re-stating
  // capacity while extracting a newly mentioned lift height), which would
  // otherwise make the assistant repeat itself.
  const changed = diffFromPrevious(slots, extracted);

  // What the deterministic flow would say next regardless of whether a
  // question is also present — computed once so both the question-handling
  // branch and the plain fallback below use the exact same phrasing.
  const pending = nextQuestion(merged, changed);

  // The customer asked something — whether or not the same message also
  // answered a pending slot (e.g. "no special requirements, but is it in
  // stock?"). Engage with the question instead of silently dropping it,
  // at whatever point in the conversation it happens.
  if (looksLikeQuestion(userText)) {
    if (pending.done) {
      // We already have (or now have, thanks to this message) ranked
      // recommendations — ground an honest answer in them.
      const matches = matchProducts(merged, stockOverrides);
      const answer = await answerQuestionWithLLM(userText, matches);
      return { slots: merged, turn: { text: answer, done: true } };
    }

    // Not enough info yet — blend an answer to the question together with
    // whatever `pending.text` already says (which may itself acknowledge
    // new information just provided), rather than dropping one or the
    // other. Falls through to the deterministic line below if no LLM is
    // configured or every provider fails.
    const answer = await answerInProgressQuestion(userText, pending.text);
    if (answer) {
      return { slots: merged, turn: { text: answer, quickReplies: pending.quickReplies, done: false } };
    }
  }

  // The deterministic flow decided what to say — adapt it to the customer's
  // own language/style (Hindi, Hinglish, English, ...) rather than always
  // answering in English regardless of how they wrote to us. Keeps the
  // exact same meaning; falls back to the English original if no LLM is
  // configured or every provider fails.
  if (hasConfiguredLLMProvider()) {
    const localized = await localizeReply(userText, pending.text);
    if (localized) {
      return { slots: merged, turn: { ...pending, text: localized } };
    }
  }

  return { slots: merged, turn: pending };
}

function looksLikeQuestion(text: string): boolean {
  return (
    /\?/.test(text) ||
    /\b(which|what|why|how|better|best|worth|recommend|difference|should i)\b/i.test(text) ||
    /\b(kaun\s*sa|kaunsa|konsa|kaunsi|kya|kaise|kitna|sahi|accha|behtar|batao|suggest|lena chahiye)\b/i.test(text)
  );
}

function diffFromPrevious(
  prev: RequirementSlots,
  extracted: Partial<RequirementSlots>
): Partial<RequirementSlots> {
  const changed: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(extracted)) {
    if (value !== (prev as Record<string, unknown>)[key]) {
      changed[key] = value;
    }
  }
  return changed as Partial<RequirementSlots>;
}

/**
 * Turns what was JUST understood into a short, natural acknowledgment —
 * "Got it — 2 tonnes for workshop use." — the way a shopkeeper repeats back
 * what a customer said before asking the next thing. Pure templating over
 * already-verified slot values, so this adds zero latency and never invents
 * anything the customer didn't say.
 */
function describeExtracted(extracted: Partial<RequirementSlots>, categorySlug?: RequirementSlots["categorySlug"]): string[] {
  const bits: string[] = [];

  if (extracted.capacityTon !== undefined) {
    bits.push(`${extracted.capacityTon} tonne${extracted.capacityTon === 1 ? "" : "s"}`);
  }
  if (extracted.secondaryValue !== undefined && categorySlug) {
    const config = SECONDARY_QUESTION_CONFIG[categorySlug];
    if (config) bits.push(`${extracted.secondaryValue}${config.unit} ${config.label.toLowerCase()}`);
  }
  if (extracted.application !== undefined) {
    bits.push(`${extracted.application.toLowerCase()} use`);
  }
  if (extracted.specialRequirement !== undefined && extracted.specialRequirement !== "None") {
    bits.push(extracted.specialRequirement.toLowerCase());
  }
  if (extracted.budgetMax !== undefined) {
    bits.push(`a budget of £${extracted.budgetMax}`);
  }

  return bits;
}

function joinNaturally(items: string[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

const ACK_OPENERS = ["Got it —", "Great —", "Perfect —", "Noted —"];
const CLARIFY_OPENERS = [
  "Sorry, I didn't quite catch that —",
  "Just to make sure I've got this right —",
];

/**
 * Decides what to ask next (deterministic — always the same priority order
 * regardless of who filled the slots) and phrases it naturally. `extracted`
 * is the delta from the turn that just happened: undefined for a fresh
 * conversation (no acknowledgment needed), an empty object when the
 * customer's message didn't add any new information (a gentle
 * re-clarification instead of robotically repeating the same line), or a
 * populated object to acknowledge before asking the next thing.
 */
export function nextQuestion(slots: RequirementSlots, extracted?: Partial<RequirementSlots>): AssistantTurn {
  const acknowledged = extracted ? describeExtracted(extracted, slots.categorySlug) : [];
  const prefix =
    acknowledged.length > 0
      ? `${pickRandom(ACK_OPENERS)} ${joinNaturally(acknowledged)}. `
      : extracted && Object.keys(extracted).length === 0
        ? `${pickRandom(CLARIFY_OPENERS)} `
        : "";

  function turn(question: string, quickReplies?: string[]): AssistantTurn {
    return { text: `${prefix}${question}`, quickReplies, done: false };
  }

  if (!slots.categorySlug) {
    return turn("What type of lifting equipment are you looking for?", POPULAR_CATEGORY_REPLIES);
  }

  if (slots.capacityTon === undefined) {
    return turn("What lifting capacity or safe working load do you need?", [
      "0.5 tonne",
      "1 tonne",
      "2 tonnes",
      "5 tonnes",
    ]);
  }

  const secondaryConfig = SECONDARY_QUESTION_CONFIG[slots.categorySlug];
  if (secondaryConfig && slots.secondaryValue === undefined) {
    return turn(secondaryConfig.question, secondaryConfig.quickReplies);
  }

  if (slots.application === undefined) {
    return turn("What will you mainly use it for?", [
      "Workshop use",
      "Industrial site",
      "Construction",
      "Outdoor / marine",
    ]);
  }

  if (slots.specialRequirement === undefined) {
    return turn("Any special requirements, such as heavy duty use or corrosion resistance?", [
      "Heavy duty use",
      "Corrosion resistant",
      "No special requirements",
    ]);
  }

  const categoryName = slots.categoryLabel?.toLowerCase() ?? "product";
  const doneLines = [
    `${prefix}Perfect, that's everything I need — let me find the best ${categoryName} for you...`,
    `${prefix}Great, I have enough to go on — pulling up the best matches now...`,
  ];
  return { text: pickRandom(doneLines), done: true };
}
