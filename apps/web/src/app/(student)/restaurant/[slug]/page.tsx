"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, Clock, ShoppingBag, Star, Users } from "lucide-react";

import { StatusPanel } from "@/components/feedback/status-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DishCard } from "@/components/ui/dish-card";
import { getVendorEligibilityReason, isVendorEligible } from "@/lib/services/policy-engine";
import { formatINR } from "@/lib/utils/format";
import { useCampusStore } from "@/stores/campus-store";

export default function RestaurantDetailPage() {
  const params = useParams<{ slug: string }>();
  const campuses = useCampusStore((s) => s.campuses);
  const selectedCampusId = useCampusStore((s) => s.selectedCampusId);
  const vendors = useCampusStore((s) => s.vendors);
  const menuItems = useCampusStore((s) => s.menuItems);
  const cart = useCampusStore((s) => s.cart);

  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const campus = campuses.find((c) => c.id === selectedCampusId) ?? campuses[0]!;
  const vendor = vendors.find((v) => v.slug === params.slug);

  const vendorItems = useMemo(
    () => (vendor ? menuItems.filter((m) => m.vendorId === vendor.id) : []),
    [menuItems, vendor]
  );

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(vendorItems.map((i) => i.category)))],
    [vendorItems]
  );

  const displayedItems = useMemo(
    () =>
      selectedCategory === "All"
        ? vendorItems
        : vendorItems.filter((i) => i.category === selectedCategory),
    [vendorItems, selectedCategory]
  );

  if (!vendor) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <StatusPanel
          tone="error"
          title="Vendor not found"
          description="This vendor profile could not be located in the demo catalogue."
        />
      </div>
    );
  }

  const eligible = isVendorEligible(vendor, campus);
  const reason = getVendorEligibilityReason(vendor, campus);
  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6">
      <Link
        href="/discover"
        className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-ink-secondary hover:text-brand-primary"
      >
        <ArrowLeft aria-hidden="true" className="size-3.5" />
        Back to Discovery
      </Link>

      {/* Cover Banner */}
      <Card className="overflow-hidden p-0">
        <div className="grid md:grid-cols-12">
          <div className="relative aspect-16/10 md:col-span-5 md:aspect-auto">
            <Image
              src={vendor.coverImage}
              alt={vendor.name}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 40vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col justify-between p-6 md:col-span-7">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={eligible ? "success" : "warning"}>
                  {eligible ? "Eligible in Active Campus Mode" : "Policy Restricted"}
                </Badge>
                <Badge variant="neutral">
                  {vendor.priceRange} · {vendor.openHours}
                </Badge>
              </div>
              <h1 className="font-display text-3xl font-bold text-ink-primary">{vendor.name}</h1>
              <p className="text-sm text-ink-secondary">{vendor.description}</p>
              <p className="text-xs font-medium text-ink-muted">{reason}</p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-border-subtle pt-4 text-xs font-semibold">
              <span className="inline-flex items-center gap-1 text-ink-primary">
                <Star aria-hidden="true" className="size-4 fill-amber-400 text-amber-500" />
                {vendor.rating.toFixed(1)} ({vendor.ratingCount} ratings)
              </span>
              <span className="inline-flex items-center gap-1 text-ink-primary">
                <Clock aria-hidden="true" className="size-4 text-brand-primary" />~
                {vendor.avgPrepMins} min avg prep
              </span>
              <span className="inline-flex items-center gap-1 text-ink-primary">
                <Users aria-hidden="true" className="size-4 text-brand-primary" />
                {vendor.queueCount} orders in queue ({vendor.kitchenCapacityPct}% capacity)
              </span>
            </div>
          </div>
        </div>
      </Card>

      {!eligible ? (
        <div className="rounded-2xl border border-status-warning-border bg-status-warning-bg p-4 text-sm text-status-warning">
          <strong>Policy Note:</strong> {reason} Switch {campus.shortName} to Restricted or Open
          mode in Admin to order from this external partner.
        </div>
      ) : null}

      {/* Menu Category Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setSelectedCategory(c)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                selectedCategory === c
                  ? "border-brand-primary bg-brand-primary text-brand-primary-foreground"
                  : "border-border-subtle bg-surface-card text-ink-secondary"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {cartCount > 0 ? (
          <Button asChild>
            <Link href="/checkout">
              <ShoppingBag aria-hidden="true" className="size-4" />
              Checkout ({cartCount} · {formatINR(cartTotal)})
            </Link>
          </Button>
        ) : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {displayedItems.map((item) => (
          <DishCard key={item.id} item={item} vendor={vendor} />
        ))}
      </div>
    </div>
  );
}
