"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Clock, FastForward, MapPin, QrCode, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { StatusPanel } from "@/components/feedback/status-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DemoQr } from "@/components/ui/demo-qr";
import { Input, Select } from "@/components/ui/input";
import { formatINR, formatRelativeTime } from "@/lib/utils/format";
import { useCampusStore } from "@/stores/campus-store";
import type { OrderStatus } from "@/types/campus";

const TIMELINE_STAGES: { status: OrderStatus; label: string; desc: string }[] = [
  { status: "confirmed", label: "Order Confirmed", desc: "Idempotent demo order recorded" },
  { status: "accepted", label: "Accepted by Vendor", desc: "Kitchen queued your ticket" },
  { status: "preparing", label: "Preparing", desc: "Chef actively preparing items" },
  { status: "ready_for_pickup", label: "Ready for Pickup", desc: "Placed on express QR rack" },
  { status: "collected", label: "Collected", desc: "Single-use DEMO QR verified" },
];

export default function TrackingPage() {
  const orders = useCampusStore((s) => s.orders);
  const activeOrderId = useCampusStore((s) => s.activeOrderId);
  const setActiveOrderId = useCampusStore((s) => s.setActiveOrderId);
  const advanceOrderStatus = useCampusStore((s) => s.advanceOrderStatus);
  const verifyPickupToken = useCampusStore((s) => s.verifyPickupToken);

  const activeOrder = orders.find((o) => o.id === activeOrderId) ?? orders[0];
  const [tokenInput, setTokenInput] = useState("");

  if (!activeOrder) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <StatusPanel
          tone="empty"
          title="No orders to track yet"
          description="Place a simulated order from Checkout or Group Order to view live timeline and QR pickup."
        />
      </div>
    );
  }

  const currentIdx = TIMELINE_STAGES.findIndex((s) => s.status === activeOrder.status);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="warning">DEMO TRACKING · SIMULATED ORDER</Badge>
            <Badge variant="neutral">{activeOrder.id}</Badge>
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink-primary sm:text-4xl">
            Order Tracking &amp; QR Pickup Pass
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Interactive demonstration timeline synchronized with Vendor Order Management.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            aria-label="Select demo order to track"
            value={activeOrder.id}
            onChange={(e) => setActiveOrderId(e.target.value)}
            className="w-auto min-w-48"
          >
            {orders.map((o) => (
              <option key={o.id} value={o.id}>
                {o.id} · {o.vendorName} ({o.status.replaceAll("_", " ")})
              </option>
            ))}
          </Select>
          <Button
            variant="secondary"
            disabled={activeOrder.status === "collected" || activeOrder.status === "rejected"}
            onClick={() => {
              advanceOrderStatus(activeOrder.id);
              toast.success(`Advanced ${activeOrder.id} to next demo stage`);
            }}
          >
            <FastForward aria-hidden="true" className="size-4" />
            Advance Demo Stage
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Timeline & Order Summary */}
        <div className="space-y-6 lg:col-span-7">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle>{activeOrder.vendorName}</CardTitle>
                  <CardDescription>
                    <span className="inline-flex items-center gap-1">
                      <MapPin aria-hidden="true" className="size-3.5 text-brand-primary" />
                      {activeOrder.zoneName} · {activeOrder.fulfilmentType.replaceAll("_", " ")}
                    </span>
                  </CardDescription>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-tint px-3 py-1 text-xs font-bold text-brand-primary">
                    <Clock aria-hidden="true" className="size-3.5" />
                    {activeOrder.estimatedReadyMins > 0
                      ? `~${activeOrder.estimatedReadyMins} min ETA`
                      : activeOrder.status === "collected"
                        ? "Completed"
                        : "Ready now"}
                  </span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ol className="space-y-4">
                {TIMELINE_STAGES.map((stage, idx) => {
                  const done = currentIdx >= idx;
                  const isCurrent = currentIdx === idx;
                  const event = activeOrder.timeline.find((t) => t.status === stage.status);
                  return (
                    <li key={stage.status} className="flex items-start gap-3.5">
                      <span
                        className={`mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                          done
                            ? "border-brand-primary bg-brand-primary text-white"
                            : "border-border-strong bg-surface-subtle text-ink-muted"
                        }`}
                      >
                        {done ? <CheckCircle2 aria-hidden="true" className="size-4" /> : idx + 1}
                      </span>
                      <div className="flex-1 border-b border-border-subtle pb-3 last:border-none">
                        <div className="flex items-center justify-between gap-2">
                          <p
                            className={`font-display text-sm font-bold ${
                              isCurrent ? "text-brand-primary" : "text-ink-primary"
                            }`}
                          >
                            {stage.label}
                          </p>
                          {event ? (
                            <span className="text-[11px] text-ink-muted">
                              {formatRelativeTime(event.timestamp)}
                            </span>
                          ) : null}
                        </div>
                        <p className="text-xs text-ink-muted">{event?.note ?? stage.desc}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Order Items &amp; Receipt</CardTitle>
              <CardDescription>
                Paid via simulated {activeOrder.paymentMethod.toUpperCase()} ·{" "}
                {activeOrder.studentName}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {activeOrder.items.map((item) => (
                <div key={item.menuItemId} className="flex justify-between">
                  <span className="text-ink-secondary">
                    {item.quantity} × {item.name}
                  </span>
                  <span className="font-mono">{formatINR(item.price * item.quantity)}</span>
                </div>
              ))}
              <div className="flex justify-between border-t border-border-subtle pt-3 font-display text-base font-bold">
                <span>Total</span>
                <span>{formatINR(activeOrder.total)}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: DEMO QR Pickup Pass & Verification */}
        <Card className="h-fit lg:col-span-5">
          <CardHeader>
            <div className="flex items-center gap-2 text-brand-primary">
              <QrCode aria-hidden="true" className="size-5" />
              <CardTitle>Single-Use Pickup QR Pass</CardTitle>
            </div>
            <CardDescription>
              Visibly stamped as DEMO. Simulate counter scan to verify handoff.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-5">
            <DemoQr value={activeOrder.pickupToken} size={190} label="DEMO PICKUP QR — NOT REAL" />

            <div className="w-full space-y-3 border-t border-border-subtle pt-4">
              <p className="text-xs font-semibold text-ink-secondary">
                Simulate Vendor Counter Pickup Verification
              </p>
              <div className="flex gap-2">
                <Input
                  aria-label="Enter pickup token"
                  placeholder={activeOrder.pickupToken}
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                />
                <Button
                  variant="secondary"
                  onClick={() => {
                    const candidate = tokenInput.trim() || activeOrder.pickupToken;
                    const ok = verifyPickupToken(activeOrder.id, candidate);
                    if (ok) {
                      toast.success(`Pickup verified for ${activeOrder.id} (DEMO)`);
                      setTokenInput("");
                    } else {
                      toast.error("Token mismatch — check the DEMO QR code value");
                    }
                  }}
                >
                  <ShieldCheck aria-hidden="true" className="size-4" />
                  Verify
                </Button>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                disabled={activeOrder.status === "collected"}
                onClick={() => {
                  verifyPickupToken(activeOrder.id, activeOrder.pickupToken);
                  toast.success(`Simulated QR scan completed for ${activeOrder.id}`);
                }}
              >
                One-Click Simulate QR Scan
              </Button>
              <Link
                href="/orders"
                className="block text-center text-xs font-semibold text-brand-primary"
              >
                View Full Order History →
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
