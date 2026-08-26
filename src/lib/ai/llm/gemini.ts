import { LLMProvider } from "./types";

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.6-flash";

export const geminiProvider: LLMProvider = {
  name: "gemini",
  isConfigured: () => Boolean(process.env.GEMINI_API_KEY),

  async complete(systemPrompt: string, userPrompt: string, opts?: { jsonMode?: boolean }) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${process.env.GEMINI_API_KEY}`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: {
          ...(opts?.jsonMode ? { responseMimeType: "application/json" } : {}),
          temperature: opts?.jsonMode ? 0 : 0.3,
          // gemini-3.6-flash is a reasoning model that spends tokens on
          // hidden "thinking" before writing the answer — generous headroom
          // so the real content is never truncated to empty.
          maxOutputTokens: 2048,
        },
      }),
    });

    if (!res.ok) throw new Error(`Gemini API error: ${res.status} ${await res.text()}`);

    const data = await res.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!content || !content.trim()) throw new Error("Gemini API returned no content");

    return content.trim();
  },
};
