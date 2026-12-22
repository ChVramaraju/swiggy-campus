"use client";

import { useState } from "react";
import { Plus, Tag, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { VendorHeader } from "@/features/vendor/vendor-header";
import { useCampusStore } from "@/stores/campus-store";

export default function VendorOffersPage() {
  const activeVendorId = useCampusStore((s) => s.activeVendorId);
  const promotions = useCampusStore((s) => s.promotions);
  const createPromotion = useCampusStore((s) => s.createPromotion);
  const togglePromotion = useCampusStore((s) => s.togglePromotion);
  const deletePromotion = useCampusStore((s) => s.deletePromotion);

  const [title, setTitle] = useState("");
  const [code, setCode] = useState("");
  const [discountLabel, setDiscountLabel] = useState("₹25 off combos");
  const [windowLabel, setWindowLabel] = useState("5:00 PM – 8:00 PM");

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6">
      <VendorHeader
        title="Promotions &amp; Time-Based Offers"
        subtitle="Launch lunch rush discounts, hostel combos, and time-windowed student specials."
      />

      <Card>
        <CardHeader>
          <CardTitle>Create Campaign (DEMO)</CardTitle>
          <CardDescription>
            Configure targeted campus deals for off-peak or peak windows.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!title.trim() || !code.trim()) return;
              createPromotion({
                vendorId: activeVendorId,
                title: title.trim(),
                code: code.trim().toUpperCase(),
                discountLabel,
                windowLabel,
                active: true,
              });
              setTitle("");
              setCode("");
              toast.success("Demo promotion campaign created");
            }}
            className="grid gap-3 sm:grid-cols-5"
          >
            <Input
              className="sm:col-span-2"
              aria-label="Campaign title"
              placeholder="e.g. Evening Hostel Combo"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <Input
              aria-label="Promo code"
              placeholder="HOSTEL25"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
            <Input
              aria-label="Discount label"
              value={discountLabel}
              onChange={(e) => setDiscountLabel(e.target.value)}
            />
            <Input
              aria-label="Time window"
              value={windowLabel}
              onChange={(e) => setWindowLabel(e.target.value)}
            />
            <Button type="submit" className="sm:col-span-5">
              <Plus aria-hidden="true" className="size-4" />
              Launch Offer
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        {promotions.map((promo) => (
          <Card key={promo.id} className="flex flex-col justify-between gap-4 p-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-brand-primary">
                  <Tag aria-hidden="true" className="size-4" />
                  {promo.code}
                </span>
                <Badge variant={promo.active ? "success" : "neutral"}>
                  {promo.active ? "Active" : "Paused"}
                </Badge>
              </div>
              <h2 className="mt-2 font-display text-lg font-bold text-ink-primary">
                {promo.title}
              </h2>
              <p className="mt-1 text-xs text-ink-secondary">{promo.discountLabel}</p>
              <p className="mt-1 text-xs text-ink-muted">
                Window: {promo.windowLabel} · {promo.redemptions} demo redemptions
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-border-subtle pt-3">
              <Button size="sm" variant="secondary" onClick={() => togglePromotion(promo.id)}>
                {promo.active ? "Pause" : "Activate"}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                aria-label={`Delete ${promo.code}`}
                onClick={() => deletePromotion(promo.id)}
              >
                <Trash2 aria-hidden="true" className="size-4 text-status-error" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
