"use client";

import Link from "next/link";
import { ArrowRight, Receipt } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatINR, formatRelativeTime } from "@/lib/utils/format";
import { useCampusStore } from "@/stores/campus-store";

export default function OrdersHistoryPage() {
  const orders = useCampusStore((s) => s.orders);
  const setActiveOrderId = useCampusStore((s) => s.setActiveOrderId);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div>
        <Badge variant="warning">DEMO ORDER HISTORY</Badge>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink-primary">Your Orders</h1>
        <p className="mt-1 text-sm text-ink-muted">
          All simulated orders placed in this session alongside seeded campus examples.
        </p>
      </div>

      <div className="space-y-4">
        {orders.map((o) => (
          <Card
            key={o.id}
            className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Receipt aria-hidden="true" className="size-4 text-brand-primary" />
                <span className="font-mono text-sm font-bold text-ink-primary">{o.id}</span>
                <Badge
                  variant={
                    o.status === "collected"
                      ? "success"
                      : o.status === "rejected" || o.status === "cancelled"
                        ? "error"
                        : "accent"
                  }
                >
                  {o.status.replaceAll("_", " ")}
                </Badge>
                {o.isGroupOrder ? <Badge variant="neutral">Group Order</Badge> : null}
              </div>
              <p className="font-display text-base font-bold text-ink-primary">{o.vendorName}</p>
              <p className="text-xs text-ink-muted">
                {o.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")} ·{" "}
                {formatRelativeTime(o.createdAt)}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="font-display text-lg font-bold text-ink-primary">
                  {formatINR(o.total)}
                </p>
                <p className="text-[11px] text-ink-muted uppercase">{o.paymentMethod} demo</p>
              </div>
              <Button size="sm" variant="secondary" asChild onClick={() => setActiveOrderId(o.id)}>
                <Link href="/tracking">
                  Track
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </Link>
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
