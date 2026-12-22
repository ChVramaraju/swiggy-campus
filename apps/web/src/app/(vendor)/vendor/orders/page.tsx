"use client";

import { useMemo, useState } from "react";
import { Check, ChefHat, PackageCheck, XCircle } from "lucide-react";
import { toast } from "sonner";

import { StatusPanel } from "@/components/feedback/status-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { VendorHeader } from "@/features/vendor/vendor-header";
import { formatINR, formatRelativeTime } from "@/lib/utils/format";
import { useCampusStore } from "@/stores/campus-store";
import type { OrderStatus } from "@/types/campus";

const TABS: { id: "all" | OrderStatus; label: string }[] = [
  { id: "all", label: "All Orders" },
  { id: "confirmed", label: "New" },
  { id: "accepted", label: "Accepted" },
  { id: "preparing", label: "Preparing" },
  { id: "ready_for_pickup", label: "Ready" },
  { id: "collected", label: "Completed" },
  { id: "rejected", label: "Rejected / Cancelled" },
];

export default function VendorOrdersPage() {
  const orders = useCampusStore((s) => s.orders);
  const advanceOrderStatus = useCampusStore((s) => s.advanceOrderStatus);
  const rejectOrder = useCampusStore((s) => s.rejectOrder);
  const [tab, setTab] = useState<"all" | OrderStatus>("all");

  const filtered = useMemo(() => {
    if (tab === "all") return orders;
    if (tab === "rejected") {
      return orders.filter((o) => o.status === "rejected" || o.status === "cancelled");
    }
    return orders.filter((o) => o.status === tab);
  }, [orders, tab]);

  const nextActionMeta = (status: OrderStatus): { label: string; next: OrderStatus } | null => {
    if (status === "confirmed") return { label: "Accept Order", next: "accepted" };
    if (status === "accepted") return { label: "Start Preparing", next: "preparing" };
    if (status === "preparing") return { label: "Mark Ready for Pickup", next: "ready_for_pickup" };
    if (status === "ready_for_pickup") return { label: "Mark Collected", next: "collected" };
    return null;
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6">
      <VendorHeader
        title="Incoming &amp; Active Orders"
        subtitle="Advancing an order status here immediately updates the Student Tracking &amp; QR screen."
      />

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              tab === t.id
                ? "border-brand-primary bg-brand-primary text-brand-primary-foreground"
                : "border-border-subtle bg-surface-card text-ink-secondary"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((order) => {
            const action = nextActionMeta(order.status);
            return (
              <Card key={order.id} className="flex flex-col justify-between gap-4 p-5">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-brand-primary">
                          {order.id}
                        </span>
                        <Badge
                          variant={
                            order.status === "collected"
                              ? "success"
                              : order.status === "rejected" || order.status === "cancelled"
                                ? "error"
                                : "warning"
                          }
                        >
                          {order.status.replaceAll("_", " ")}
                        </Badge>
                        {order.isGroupOrder ? <Badge variant="accent">Group</Badge> : null}
                      </div>
                      <p className="mt-1 font-display text-base font-bold text-ink-primary">
                        {order.vendorName} · {order.studentName}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {order.zoneName} · {formatRelativeTime(order.createdAt)} · Token{" "}
                        <code className="font-mono">{order.pickupToken}</code>
                      </p>
                    </div>
                    <span className="font-display text-lg font-bold text-ink-primary">
                      {formatINR(order.total)}
                    </span>
                  </div>

                  <ul className="space-y-1 rounded-xl bg-surface-subtle/60 p-3 text-xs">
                    {order.items.map((item) => (
                      <li key={item.menuItemId} className="flex justify-between">
                        <span className="font-medium text-ink-primary">
                          {item.quantity} × {item.name}
                        </span>
                        <span className="font-mono text-ink-muted">
                          {formatINR(item.price * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
                  {action ? (
                    <Button
                      size="sm"
                      onClick={() => {
                        advanceOrderStatus(order.id, action.next);
                        toast.success(`${order.id} moved to ${action.next.replaceAll("_", " ")}`);
                      }}
                    >
                      {order.status === "confirmed" ? (
                        <Check aria-hidden="true" className="size-4" />
                      ) : order.status === "accepted" ? (
                        <ChefHat aria-hidden="true" className="size-4" />
                      ) : (
                        <PackageCheck aria-hidden="true" className="size-4" />
                      )}
                      {action.label}
                    </Button>
                  ) : (
                    <span className="text-xs font-medium text-ink-muted">Order finalized</span>
                  )}

                  {order.status === "confirmed" || order.status === "accepted" ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        rejectOrder(order.id);
                        toast.warning(`${order.id} marked rejected (DEMO)`);
                      }}
                    >
                      <XCircle aria-hidden="true" className="size-4 text-status-error" />
                      Reject
                    </Button>
                  ) : null}
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <StatusPanel
          tone="empty"
          title="No orders in this status"
          description="Place a new order in Checkout or switch tabs to inspect seeded kitchen tickets."
        />
      )}
    </div>
  );
}
