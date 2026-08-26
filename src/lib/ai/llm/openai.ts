import { RequirementSlots } from "@/types";
import { buildUserPrompt, SYSTEM_PROMPT, validateExtracted } from "./prompt";
import { LLMProvider } from "./types";

/**
 * The intended production provider once the demo period ends — just set
 * OPENAI_API_KEY and it automatically takes priority over the free demo
 * providers (see llm/index.ts), no code changes required.
 */
const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

export const openaiProvider: LLMProvider = {
  name: "openai",
  isConfigured: () => Boolean(process.env.OPENAI_API_KEY),

  async extractSlots(message: string, knownSlots: RequirementSlots) {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: buildUserPrompt(message, knownSlots) },
        ],
        response_format: { type: "json_object" },
        temperature: 0,
        max_tokens: 400,
      }),
    });

    if (!res.ok) throw new Error(`OpenAI API error: ${res.status} ${await res.text()}`);

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error("OpenAI API returned no content");

    return validateExtracted(JSON.parse(content));
  },
};
