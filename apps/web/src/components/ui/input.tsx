"use client";

import * as React from "react";

import { cn } from "@/lib/utils/cn";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type = "text", id, name, ...props }, ref) => {
  const autoId = React.useId();
  return (
    <input
      ref={ref}
      id={id ?? autoId}
      name={name ?? id ?? autoId}
      type={type}
      className={cn(
        "flex min-h-11 w-full rounded-xl border border-border-strong bg-surface-card px-3.5 py-2 text-sm text-ink-primary placeholder:text-ink-muted/75 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
});
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, id, name, ...props }, ref) => {
  const autoId = React.useId();
  return (
    <textarea
      ref={ref}
      id={id ?? autoId}
      name={name ?? id ?? autoId}
      className={cn(
        "flex min-h-24 w-full rounded-xl border border-border-strong bg-surface-card px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted/75 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, id, name, ...props }, ref) => {
  const autoId = React.useId();
  return (
    <select
      ref={ref}
      id={id ?? autoId}
      name={name ?? id ?? autoId}
      className={cn(
        "flex min-h-11 w-full rounded-xl border border-border-strong bg-surface-card px-3 py-2 text-sm text-ink-primary disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
});
Select.displayName = "Select";
