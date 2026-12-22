"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Bell, CheckCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { StatusPanel } from "@/components/feedback/status-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatRelativeTime } from "@/lib/utils/format";
import { useCampusStore } from "@/stores/campus-store";
import type { AppNotification } from "@/types/campus";

const CATEGORIES: ("all" | AppNotification["category"])[] = [
  "all",
  "order",
  "group",
  "matching",
  "vendor",
  "offer",
  "campus",
];

export default function NotificationsPage() {
  const notifications = useCampusStore((s) => s.notifications);
  const markNotificationRead = useCampusStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useCampusStore((s) => s.markAllNotificationsRead);
  const clearNotifications = useCampusStore((s) => s.clearNotifications);

  const [cat, setCat] = useState<"all" | AppNotification["category"]>("all");

  const filtered = useMemo(
    () => (cat === "all" ? notifications : notifications.filter((n) => n.category === cat)),
    [notifications, cat]
  );

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Badge variant="warning">DEMO EVENT FEED</Badge>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink-primary">
            Notifications &amp; Activity
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Updates dynamically when you place orders, advance vendor statuses, or match peers.
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              markAllNotificationsRead();
              toast.success("All notifications marked as read");
            }}
          >
            <CheckCheck aria-hidden="true" className="size-4" />
            Mark All Read
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              clearNotifications();
              toast.info("Notification feed cleared");
            }}
          >
            <Trash2 aria-hidden="true" className="size-4" />
            Clear
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
              cat === c
                ? "border-brand-primary bg-brand-primary text-brand-primary-foreground"
                : "border-border-subtle bg-surface-card text-ink-secondary"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((n) => (
            <Card
              key={n.id}
              className={`flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center ${
                n.read ? "opacity-75" : "border-brand-primary/35 bg-brand-tint/20"
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-brand-primary">
                  <Bell aria-hidden="true" className="size-4" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-ink-primary">{n.title}</p>
                    <Badge variant="neutral" className="px-2 py-0.5 text-[10px] uppercase">
                      {n.category}
                    </Badge>
                    {!n.read ? <Badge variant="accent">New</Badge> : null}
                  </div>
                  <p className="mt-1 text-xs text-ink-secondary">{n.message}</p>
                  <p className="mt-1 text-[11px] text-ink-muted">
                    {formatRelativeTime(n.timestamp)}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 gap-2">
                {!n.read ? (
                  <Button size="sm" variant="ghost" onClick={() => markNotificationRead(n.id)}>
                    Mark read
                  </Button>
                ) : null}
                {n.href ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    asChild
                    onClick={() => markNotificationRead(n.id)}
                  >
                    <Link href={n.href}>Open</Link>
                  </Button>
                ) : null}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <StatusPanel
          tone="empty"
          title="No notifications in this category"
          description="Interact with orders, matching, group carts, or campus policy switches to generate live demo events."
        />
      )}
    </div>
  );
}
