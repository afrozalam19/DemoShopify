import { ReactNode } from "react";

type Tone = "success" | "orange" | "navy" | "muted" | "warning";

const toneClasses: Record<Tone, string> = {
  success: "bg-success-bg text-success",
  orange: "bg-orange/10 text-orange-dark",
  navy: "bg-navy text-white",
  muted: "bg-surface-muted text-graphite-muted",
  warning: "bg-amber-100 text-amber-800",
};

export function Badge({ tone = "muted", children, className = "" }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold tracking-tight ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function DemoDataBadge({ className = "" }: { className?: string }) {
  return (
    <Badge tone="warning" className={className}>
      Demo data — not a live catalogue
    </Badge>
  );
}
