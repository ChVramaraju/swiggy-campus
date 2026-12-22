import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils/cn";

export const buttonVariants = cva(
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-brand-primary text-brand-primary-foreground shadow-xs hover:bg-brand-primary-hover",
        secondary:
          "border border-border-subtle bg-surface-subtle text-ink-primary hover:border-border-strong",
        outline:
          "border border-border-strong bg-transparent text-ink-primary hover:bg-surface-subtle",
        ghost: "bg-transparent text-ink-primary hover:bg-surface-subtle",
      },
      size: {
        sm: "min-h-9 rounded-lg px-3 py-1.5 text-xs",
        md: "min-h-11 px-4 py-2 text-sm",
        lg: "min-h-12 rounded-2xl px-6 py-3 text-base",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type = "button", ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : type}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
