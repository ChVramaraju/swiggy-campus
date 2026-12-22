import { AlertTriangle, CheckCircle2, Info, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

type StatusTone = "loading" | "empty" | "error" | "success";

interface StatusPanelProps {
  tone: StatusTone;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

const TONE_META: Record<
  StatusTone,
  {
    icon: typeof Info;
    iconClass: string;
    role: "status" | "alert";
  }
> = {
  loading: {
    icon: Loader2,
    iconClass: "text-brand-primary motion-safe:animate-spin",
    role: "status",
  },
  empty: {
    icon: Info,
    iconClass: "text-ink-muted",
    role: "status",
  },
  error: {
    icon: AlertTriangle,
    iconClass: "text-status-error",
    role: "alert",
  },
  success: {
    icon: CheckCircle2,
    iconClass: "text-status-success",
    role: "status",
  },
};

export function StatusPanel({
  tone,
  title,
  description,
  actionLabel,
  onAction,
  className,
}: StatusPanelProps) {
  const { icon: Icon, iconClass, role } = TONE_META[tone];

  return (
    <Card
      role={role}
      aria-live={tone === "error" ? "assertive" : "polite"}
      className={cn("mx-auto max-w-xl text-center", className)}
    >
      <div className="flex flex-col items-center gap-3">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-surface-subtle">
          <Icon aria-hidden="true" className={cn("size-6", iconClass)} />
        </span>
        <h2 className="font-display text-xl font-semibold text-ink-primary">{title}</h2>
        <p className="max-w-prose text-sm text-ink-muted">{description}</p>
        {actionLabel && onAction ? (
          <Button variant="secondary" onClick={onAction} className="mt-2">
            {actionLabel}
          </Button>
        ) : null}
      </div>
    </Card>
  );
}
