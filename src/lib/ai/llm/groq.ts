import { LLMProvider } from "./types";

const GROQ_MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-20b";

export const groqProvider: LLMProvider = {
  name: "groq",
  isConfigured: () => Boolean(process.env.GROQ_API_KEY),

  async complete(systemPrompt: string, userPrompt: string, opts?: { jsonMode?: boolean }) {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        ...(opts?.jsonMode ? { response_format: { type: "json_object" } } : {}),
        temperature: opts?.jsonMode ? 0 : 0.3,
        // gpt-oss models spend tokens on internal reasoning before writing
        // the answer — reasoning_effort keeps that short, and max_tokens
        // has generous headroom so the answer is never truncated to empty.
        reasoning_effort: "low",
        max_tokens: 1024,
      }),
    });

    if (!res.ok) throw new Error(`Groq API error: ${res.status} ${await res.text()}`);

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content || !content.trim()) throw new Error("Groq API returned no content");

    return content.trim();
  },
};
