import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils/cn";

export const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium tracking-wide",
  {
    variants: {
      variant: {
        neutral: "border-border-subtle bg-surface-subtle text-ink-secondary",
        accent: "border-brand-primary/25 bg-brand-tint text-brand-primary",
        success: "border-status-success-border bg-status-success-bg text-status-success",
        warning: "border-status-warning-border bg-status-warning-bg text-status-warning",
        error: "border-status-error-border bg-status-error-bg text-status-error",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
