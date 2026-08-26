export interface LLMProvider {
  name: string;
  isConfigured(): boolean;
  /**
   * Runs one completion given a system + user prompt. `jsonMode` requests a
   * strict JSON object response where the provider supports it. Returns the
   * raw text content, or throws on any failure (network, bad key, rate
   * limit, empty/malformed response) — callers decide how to fall back.
   */
  complete(systemPrompt: string, userPrompt: string, opts?: { jsonMode?: boolean }): Promise<string>;
}
