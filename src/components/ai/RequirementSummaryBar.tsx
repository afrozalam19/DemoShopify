import { SECONDARY_QUESTION_CONFIG } from "@/lib/data/categories";
import { RequirementSlots } from "@/types";

export function RequirementSummaryBar({ slots }: { slots: RequirementSlots }) {
  const items: { label: string; value: string }[] = [];
  const secondaryConfig = slots.categorySlug ? SECONDARY_QUESTION_CONFIG[slots.categorySlug] : undefined;

  if (slots.categoryLabel) items.push({ label: "Category", value: slots.categoryLabel });
  if (slots.capacityTon !== undefined) items.push({ label: "Capacity", value: `${slots.capacityTon} Ton` });
  if (slots.secondaryValue !== undefined && secondaryConfig)
    items.push({ label: secondaryConfig.label, value: `${slots.secondaryValue}${secondaryConfig.unit}` });
  if (slots.application) items.push({ label: "Use", value: slots.application });
  if (slots.environment) items.push({ label: "Environment", value: slots.environment });
  if (slots.specialRequirement && slots.specialRequirement !== "None")
    items.push({ label: "Special", value: slots.specialRequirement });

  if (items.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2 rounded-xl bg-success-bg px-4 py-3 text-sm">
      <span className="font-medium text-success">Based on your requirements:</span>
      {items.map((item) => (
        <span key={item.label} className="text-graphite">
          <span className="text-graphite-muted">{item.label}:</span> {item.value}
        </span>
      ))}
    </div>
  );
}
