"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CheckCircle2, Clock, Copy, Plus, Trash2, UserPlus, Users } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { getEligibleVendors } from "@/lib/services/policy-engine";
import { formatINR } from "@/lib/utils/format";
import { useCampusStore } from "@/stores/campus-store";

const GROUP_STAGES = [
  { id: "waiting", label: "Waiting for participants" },
  { id: "adding", label: "Participants adding items" },
  { id: "ready", label: "Group ready" },
  { id: "confirmed", label: "Group confirmed" },
  { id: "placed", label: "Group order placed" },
] as const;

export default function GroupOrderPage() {
  const router = useRouter();
  const campuses = useCampusStore((s) => s.campuses);
  const selectedCampusId = useCampusStore((s) => s.selectedCampusId);
  const vendors = useCampusStore((s) => s.vendors);
  const menuItems = useCampusStore((s) => s.menuItems);
  const groupOrder = useCampusStore((s) => s.groupOrder);

  const createGroupOrder = useCampusStore((s) => s.createGroupOrder);
  const addItemToGroupParticipant = useCampusStore((s) => s.addItemToGroupParticipant);
  const simulateParticipantJoin = useCampusStore((s) => s.simulateParticipantJoin);
  const removeGroupParticipant = useCampusStore((s) => s.removeGroupParticipant);
  const advanceGroupStatus = useCampusStore((s) => s.advanceGroupStatus);
  const convertGroupOrderToOrder = useCampusStore((s) => s.convertGroupOrderToOrder);

  const campus = campuses.find((c) => c.id === selectedCampusId) ?? campuses[0]!;
  const eligibleVendors = useMemo(() => getEligibleVendors(vendors, campus), [vendors, campus]);

  const [newTitle, setNewTitle] = useState("Hostel Wing Dinner Split");
  const [newVendorId, setNewVendorId] = useState(eligibleVendors[0]?.id ?? "v-nizam-biryani");
  const effectiveNewVendorId = eligibleVendors.some((v) => v.id === newVendorId)
    ? newVendorId
    : (eligibleVendors[0]?.id ?? "v-nizam-biryani");
  const [selectedDishId, setSelectedDishId] = useState(
    () => menuItems.find((m) => m.vendorId === groupOrder.vendorId)?.id ?? menuItems[0]!.id
  );

  const vendorMenu = useMemo(
    () => menuItems.filter((m) => m.vendorId === groupOrder.vendorId && m.available),
    [menuItems, groupOrder.vendorId]
  );

  const participantSubtotals = groupOrder.participants.map((p) => ({
    ...p,
    subtotal: p.items.reduce((s, i) => s + i.price * i.quantity, 0),
  }));

  const rawGroupSubtotal = participantSubtotals.reduce((s, p) => s + p.subtotal, 0);
  const discount = Math.round((rawGroupSubtotal * groupOrder.groupDiscountPct) / 100);
  const tax = Math.round((rawGroupSubtotal - discount) * 0.05);
  const grandTotal =
    rawGroupSubtotal > 0 ? rawGroupSubtotal - discount + 4 + groupOrder.sharedDeliveryFee + tax : 0;
  const perPersonFeeShare =
    groupOrder.participants.length > 0
      ? Math.round(
          (4 + groupOrder.sharedDeliveryFee + tax - discount) / groupOrder.participants.length
        )
      : 0;

  const inviteUrl = `https://swiggy-campus.demo/group/${groupOrder.code}`;

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      toast.success("Demo invitation link copied", { description: inviteUrl });
    } catch {
      toast.info(`Share demo link: ${inviteUrl}`);
    }
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Badge variant="accent">SIMULATED GROUP CART · TRANSPARENT SPLIT</Badge>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink-primary sm:text-4xl">
            Smart Group Ordering
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Coordinate shared carts across hostel wings, simulate friends joining, and split fees
            transparently. Invitations and payments are simulated.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={copyInvite}>
            <Copy aria-hidden="true" className="size-3.5" />
            Copy Demo Invite ({groupOrder.code})
          </Button>
          <Button
            size="sm"
            onClick={() => {
              simulateParticipantJoin();
              toast.success("Simulated friend joined and added an item");
            }}
          >
            <UserPlus aria-hidden="true" className="size-3.5" />
            Simulate Peer Joining
          </Button>
        </div>
      </div>

      {/* Group Progress Stepper */}
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-ink-primary">{groupOrder.title}</h2>
            <p className="text-xs text-ink-muted">
              Vendor: <strong>{groupOrder.vendorName}</strong> · Drop zone: {groupOrder.zoneName} ·{" "}
              <span className="inline-flex items-center gap-1 text-status-warning">
                <Clock aria-hidden="true" className="size-3" />
                {groupOrder.deadlineMins} min left
              </span>
            </p>
          </div>
          <Button size="sm" variant="outline" onClick={advanceGroupStatus}>
            Advance Group State →
          </Button>
        </div>

        <ol className="mt-5 grid gap-2 sm:grid-cols-5">
          {GROUP_STAGES.map((stage, idx) => {
            const currentIdx = GROUP_STAGES.findIndex((s) => s.id === groupOrder.status);
            const done = idx <= currentIdx;
            return (
              <li
                key={stage.id}
                className={`flex items-center gap-2 rounded-xl border p-2.5 text-xs font-semibold ${
                  done
                    ? "border-brand-primary/40 bg-brand-tint/60 text-brand-primary"
                    : "border-border-subtle bg-surface-subtle/50 text-ink-muted"
                }`}
              >
                <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
                <span>{stage.label}</span>
              </li>
            );
          })}
        </ol>
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Participants & Individual Carts */}
        <div className="space-y-4 lg:col-span-7">
          {participantSubtotals.map((p) => (
            <Card key={p.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-brand-tint font-display text-sm font-bold text-brand-primary">
                    {p.initials}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-base font-bold text-ink-primary">
                        {p.name}
                      </h3>
                      {p.isLeader ? <Badge variant="accent">Leader</Badge> : null}
                      <Badge variant={p.status === "paid_demo" ? "success" : "neutral"}>
                        {p.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <p className="text-xs text-ink-muted">{p.hostelZone}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-display text-base font-bold text-ink-primary">
                    {formatINR(p.subtotal)}
                  </span>
                  {!p.isLeader ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={`Remove ${p.name}`}
                      onClick={() => removeGroupParticipant(p.id)}
                    >
                      <Trash2 aria-hidden="true" className="size-4 text-ink-muted" />
                    </Button>
                  ) : null}
                </div>
              </div>

              <ul className="mt-3 space-y-1.5 border-t border-border-subtle pt-3 text-xs">
                {p.items.length > 0 ? (
                  p.items.map((item, idx) => (
                    <li key={`${item.menuItemId}-${idx}`} className="flex justify-between">
                      <span className="text-ink-secondary">
                        {item.quantity} × {item.name}
                      </span>
                      <span className="font-mono font-semibold text-ink-primary">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </li>
                  ))
                ) : (
                  <li className="text-ink-muted">No items added yet.</li>
                )}
              </ul>

              <div className="mt-3 flex gap-2 border-t border-border-subtle pt-3">
                <Select
                  aria-label={`Select dish for ${p.name}`}
                  value={
                    vendorMenu.some((m) => m.id === selectedDishId)
                      ? selectedDishId
                      : (vendorMenu[0]?.id ?? "")
                  }
                  onChange={(e) => setSelectedDishId(e.target.value)}
                  className="min-h-9 text-xs"
                >
                  {vendorMenu.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({formatINR(m.price)})
                    </option>
                  ))}
                </Select>
                <Button
                  size="sm"
                  variant="secondary"
                  className="shrink-0 whitespace-nowrap"
                  onClick={() => {
                    const chosen = vendorMenu.find((m) => m.id === selectedDishId) ?? vendorMenu[0];
                    if (chosen) {
                      addItemToGroupParticipant(p.id, chosen);
                      toast.success(`Added ${chosen.name} for ${p.name}`);
                    }
                  }}
                >
                  <Plus aria-hidden="true" className="size-3.5" />
                  Add Item
                </Button>
              </div>
            </Card>
          ))}

          {/* Start fresh group order */}
          <Card>
            <CardHeader>
              <CardTitle>Create New Group Order</CardTitle>
              <CardDescription>
                Start a clean session for any eligible campus vendor.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-3">
              <Input
                aria-label="Group order title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
              <Select
                aria-label="Group vendor"
                value={effectiveNewVendorId}
                onChange={(e) => setNewVendorId(e.target.value)}
              >
                {eligibleVendors.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </Select>
              <Button
                variant="secondary"
                onClick={() => {
                  createGroupOrder({
                    title: newTitle,
                    vendorId: effectiveNewVendorId,
                    deadlineMins: 15,
                  });
                  toast.success("Created new DEMO group order");
                }}
              >
                <Users aria-hidden="true" className="size-4" />
                Start New Group
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Consolidated Allocation Summary */}
        <Card className="h-fit lg:col-span-5">
          <CardHeader>
            <CardTitle>Consolidated Group Allocation</CardTitle>
            <CardDescription>
              Per-person subtotal + transparent shared fees ({groupOrder.groupDiscountPct}% group
              discount applied).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-muted">Participants</span>
                <span className="font-semibold">{groupOrder.participants.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Items Subtotal</span>
                <span className="font-mono">{formatINR(rawGroupSubtotal)}</span>
              </div>
              <div className="flex justify-between text-status-success">
                <span>Group Combo Discount ({groupOrder.groupDiscountPct}%)</span>
                <span className="font-mono">-{formatINR(discount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Shared Delivery &amp; Platform Fee</span>
                <span className="font-mono">{formatINR(groupOrder.sharedDeliveryFee + 4)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Estimated Taxes (5%)</span>
                <span className="font-mono">{formatINR(tax)}</span>
              </div>
              <div className="flex justify-between border-t border-border-subtle pt-3 font-display text-lg font-bold text-ink-primary">
                <span>Consolidated Total</span>
                <span>{formatINR(grandTotal)}</span>
              </div>
            </div>

            <div className="rounded-xl border border-border-subtle bg-surface-subtle/60 p-3.5 text-xs">
              <p className="font-semibold text-ink-primary">Per-Person Allocation Preview (DEMO)</p>
              <ul className="mt-2 space-y-1">
                {participantSubtotals.map((p) => (
                  <li key={p.id} className="flex justify-between text-ink-secondary">
                    <span>{p.name}</span>
                    <span className="font-mono font-semibold">
                      {formatINR(Math.max(0, p.subtotal + perPersonFeeShare))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <Button
              size="lg"
              className="w-full"
              disabled={rawGroupSubtotal === 0}
              onClick={() => {
                const placed = convertGroupOrderToOrder("upi");
                if (placed) {
                  toast.success(`Group order ${placed.id} placed in DEMO mode!`);
                  router.push("/tracking");
                }
              }}
            >
              Place Simulated Group Order ({formatINR(grandTotal)})
            </Button>

            <p className="text-[11px] text-ink-muted">
              Leader confirmation creates a single consolidated demo order routed to{" "}
              {groupOrder.vendorName} and visible in Tracking &amp; Vendor Orders.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
