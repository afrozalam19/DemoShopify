import { RequirementSlots } from "@/types";

export interface LLMProvider {
  name: string;
  isConfigured(): boolean;
  /** Returns extracted slot updates, or throws on any failure (network, bad key, rate limit, malformed response). */
  extractSlots(message: string, knownSlots: RequirementSlots): Promise<Partial<RequirementSlots>>;
}
