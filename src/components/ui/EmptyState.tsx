import { ReactNode } from "react";

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-navy-border/30 bg-surface-muted/40 px-6 py-14 text-center">
      {icon && <div className="text-graphite-muted">{icon}</div>}
      <p className="text-base font-semibold text-navy">{title}</p>
      {description && <p className="max-w-sm text-sm text-graphite-muted">{description}</p>}
      {action}
    </div>
  );
}
