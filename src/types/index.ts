import { CategorySlug } from "@/lib/data/categories";

export type Environment = "Indoor" | "Outdoor" | "Both";

export type Application =
  | "Workshop"
  | "Industrial"
  | "Construction"
  | "Outdoor / Marine"
  | "General";

export type Frequency = "Occasional" | "Regular" | "Frequent";

export type SpecialRequirement = "Heavy Duty" | "Low Headroom" | "Corrosion Resistant";

export type Availability = "In Stock" | "Low Stock" | "Out of Stock";

export interface SecondarySpec {
  label: string;
  value: number;
  unit: "m" | "mm";
}

export interface Product {
  id: string;
  handle: string;
  name: string;
  brand: string;
  category: CategorySlug;
  /** Rated capacity / safe working load, in tonnes — common to every lifting product. */
  capacityTon: number;
  /** Category-specific second dimension, e.g. lift height, jaw opening, sling length. */
  secondarySpec?: SecondarySpec;
  effort: "Very Low" | "Low" | "Medium" | "High";
  weightKg: number;
  application: Application[];
  environment: Environment;
  material: string;
  price: number;
  currency: "GBP";
  /** Baseline demo stock level. Live stock can be overridden via the inventory admin. */
  stockQuantity: number;
  rating: number;
  reviewCount: number;
  specialFeatures: SpecialRequirement[];
  description: string;
  /** Always true for this POC — no live Shopify catalogue is connected yet. */
  isDemoData: true;
}

export interface RequirementSlots {
  categorySlug?: CategorySlug;
  categoryLabel?: string;
  capacityTon?: number;
  secondaryValue?: number;
  application?: Application;
  applicationRaw?: string;
  environment?: Environment;
  frequency?: Frequency;
  specialRequirement?: SpecialRequirement | "None";
  budgetMax?: number;
}

export type ChatRole = "assistant" | "user";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  text: string;
  quickReplies?: string[];
}

export interface MatchResult {
  product: Product;
  rank: number;
  score: number;
  reasons: string[];
  unmet: string[];
  availability: Availability;
  stockQuantity: number;
}

export type SearchStage = "chat" | "results" | "compare";

export interface DemoCartLine {
  product: Product;
  quantity: number;
}
