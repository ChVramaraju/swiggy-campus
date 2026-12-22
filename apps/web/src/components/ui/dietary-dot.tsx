import { cn } from "@/lib/utils/cn";
import type { DietaryType } from "@/types/campus";

interface DietaryDotProps {
  dietary: DietaryType;
  showLabel?: boolean;
  className?: string;
}

const META: Record<DietaryType, { label: string; border: string; fill: string }> = {
  veg: {
    label: "Veg",
    border: "border-emerald-700 dark:border-emerald-400",
    fill: "bg-emerald-700 dark:bg-emerald-400",
  },
  vegan: {
    label: "Vegan",
    border: "border-emerald-600 dark:border-emerald-400",
    fill: "bg-emerald-600 dark:bg-emerald-400",
  },
  egg: {
    label: "Egg",
    border: "border-amber-600 dark:border-amber-400",
    fill: "bg-amber-600 dark:bg-amber-400",
  },
  non_veg: {
    label: "Non-veg",
    border: "border-rose-700 dark:border-rose-400",
    fill: "bg-rose-700 dark:bg-rose-400",
  },
};

export function DietaryDot({ dietary, showLabel = false, className }: DietaryDotProps) {
  const m = META[dietary];
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)} aria-label={m.label}>
      <span
        className={cn(
          "inline-flex size-4 shrink-0 items-center justify-center rounded-[3px] border-2 bg-surface-card",
          m.border
        )}
      >
        <span className={cn("size-2 rounded-full", m.fill)} />
      </span>
      {showLabel ? <span className="text-xs font-medium text-ink-muted">{m.label}</span> : null}
    </span>
  );
}
