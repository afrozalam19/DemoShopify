import { RequirementSlots } from "@/types";
import { buildUserPrompt, SYSTEM_PROMPT, validateExtracted } from "./prompt";
import { LLMProvider } from "./types";

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash";

export const geminiProvider: LLMProvider = {
  name: "gemini",
  isConfigured: () => Boolean(process.env.GEMINI_API_KEY),

  async extractSlots(message: string, knownSlots: RequirementSlots) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${process.env.GEMINI_API_KEY}`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: buildUserPrompt(message, knownSlots) }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0, maxOutputTokens: 400 },
      }),
    });

    if (!res.ok) throw new Error(`Gemini API error: ${res.status} ${await res.text()}`);

    const data = await res.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!content) throw new Error("Gemini API returned no content");

    return validateExtracted(JSON.parse(content));
  },
};
