import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
  trend?: string;
  className?: string;
}

export function StatCard({ label, value, hint, icon, trend, className }: StatCardProps) {
  return (
    <div
      className={cn(
        "flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface-card p-5 shadow-xs",
        className
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
          {label}
        </span>
        {icon ? (
          <span className="inline-flex size-9 items-center justify-center rounded-xl bg-brand-tint text-brand-primary">
            {icon}
          </span>
        ) : null}
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-2">
        <span className="font-display text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
          {value}
        </span>
        {trend ? (
          <span className="rounded-full bg-status-success-bg px-2 py-0.5 text-xs font-semibold text-status-success">
            {trend}
          </span>
        ) : null}
      </div>
      {hint ? <p className="mt-1.5 text-xs text-ink-muted">{hint}</p> : null}
    </div>
  );
}
