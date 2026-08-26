import { RequirementSlots } from "@/types";
import { buildUserPrompt, SYSTEM_PROMPT, validateExtracted } from "./prompt";
import { LLMProvider } from "./types";

const GROQ_MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-20b";

export const groqProvider: LLMProvider = {
  name: "groq",
  isConfigured: () => Boolean(process.env.GROQ_API_KEY),

  async extractSlots(message: string, knownSlots: RequirementSlots) {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: buildUserPrompt(message, knownSlots) },
        ],
        response_format: { type: "json_object" },
        temperature: 0,
        // gpt-oss models spend tokens on internal reasoning before writing
        // the JSON answer — reasoning_effort keeps that short, and max_tokens
        // has generous headroom so the answer is never truncated to empty.
        reasoning_effort: "low",
        max_tokens: 1024,
      }),
    });

    if (!res.ok) throw new Error(`Groq API error: ${res.status} ${await res.text()}`);

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error("Groq API returned no content");

    return validateExtracted(JSON.parse(content));
  },
};
