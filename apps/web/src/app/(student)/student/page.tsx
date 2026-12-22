"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  Bell,
  Bot,
  Clock,
  Flame,
  MapPin,
  Search,
  Sparkles,
  Tag,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DishCard } from "@/components/ui/dish-card";
import { Input } from "@/components/ui/input";
import { VendorCard } from "@/components/ui/vendor-card";
import { CAMPUS_MODE_INFO, getEligibleVendors } from "@/lib/services/policy-engine";
import { formatINR } from "@/lib/utils/format";
import { useCampusStore } from "@/stores/campus-store";
import type { DishCategory } from "@/types/campus";

const QUICK_CATEGORIES: ("All" | DishCategory)[] = [
  "All",
  "Biryani",
  "South Indian",
  "Snacks",
  "Rolls & Wraps",
  "Beverages",
  "Healthy",
  "Combos",
];

export default function StudentHomePage() {
  const campuses = useCampusStore((s) => s.campuses);
  const selectedCampusId = useCampusStore((s) => s.selectedCampusId);
  const selectedZoneId = useCampusStore((s) => s.selectedZoneId);
  const vendors = useCampusStore((s) => s.vendors);
  const menuItems = useCampusStore((s) => s.menuItems);
  const studentProfile = useCampusStore((s) => s.studentProfile);
  const walletBalance = useCampusStore((s) => s.walletBalance);
  const notifications = useCampusStore((s) => s.notifications);
  const orders = useCampusStore((s) => s.orders);
  const coupons = useCampusStore((s) => s.coupons);
  const applyCoupon = useCampusStore((s) => s.applyCoupon);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"All" | DishCategory>("All");
  const [maxBudget, setMaxBudget] = useState<"all" | "100" | "150">("all");

  const campus = campuses.find((c) => c.id === selectedCampusId) ?? campuses[0]!;
  const zone = campus.zones.find((z) => z.id === selectedZoneId) ?? campus.zones[0];
  const modeMeta = CAMPUS_MODE_INFO[campus.operatingMode];
  const eligibleVendors = useMemo(() => getEligibleVendors(vendors, campus), [vendors, campus]);
  const eligibleVendorMap = useMemo(
    () => new Map(eligibleVendors.map((v) => [v.id, v])),
    [eligibleVendors]
  );

  const filteredDishes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (!eligibleVendorMap.has(item.vendorId)) return false;
      if (category !== "All" && item.category !== category) return false;
      if (maxBudget === "100" && item.price > 100) return false;
      if (maxBudget === "150" && item.price > 150) return false;
      if (q) {
        const vendorName = eligibleVendorMap.get(item.vendorId)?.name.toLowerCase() ?? "";
        return (
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          vendorName.includes(q)
        );
      }
      return true;
    });
  }, [menuItems, eligibleVendorMap, category, maxBudget, query]);

  const trendingDishes = useMemo(
    () => filteredDishes.filter((d) => d.trending).slice(0, 4),
    [filteredDishes]
  );
  const budgetDishes = useMemo(
    () => [...filteredDishes].filter((d) => d.price <= 100).slice(0, 4),
    [filteredDishes]
  );

  const unreadCount = notifications.filter((n) => !n.read).length;
  const activeOrder = orders.find((o) => o.status !== "collected" && o.status !== "cancelled");

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-8 sm:px-6">
      {/* Hero Banner / Context */}
      <section className="rounded-3xl border border-border-subtle bg-gradient-to-br from-brand-tint via-surface-card to-surface-subtle p-6 shadow-xs sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent">
                <MapPin aria-hidden="true" className="size-3.5" />
                {campus.name} · {zone?.name}
              </Badge>
              <Badge variant={campus.operatingMode === "open" ? "success" : "warning"}>
                {modeMeta.label}
              </Badge>
              <Badge variant="neutral">DEMO WALLET &amp; FIXTURES</Badge>
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl">
              Good to see you, {studentProfile.name.split(" ")[0]}
            </h1>
            <p className="max-w-2xl text-sm text-ink-secondary">
              {modeMeta.summary} Showing {eligibleVendors.length} approved vendors for{" "}
              {campus.shortName}.
            </p>
          </div>

          {/* Quick Student Telemetry Strip */}
          <div className="grid grid-cols-3 gap-3 sm:min-w-80">
            <Link
              href="/wallet"
              className="rounded-2xl border border-border-subtle bg-surface-card p-3.5 no-underline transition-colors hover:border-brand-primary"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted">
                <Wallet aria-hidden="true" className="size-3.5 text-brand-primary" />
                Demo Wallet
              </div>
              <p className="mt-1 font-display text-lg font-bold text-ink-primary">
                {formatINR(walletBalance)}
              </p>
            </Link>

            <Link
              href="/loyalty"
              className="rounded-2xl border border-border-subtle bg-surface-card p-3.5 no-underline transition-colors hover:border-brand-primary"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted">
                <Award aria-hidden="true" className="size-3.5 text-brand-primary" />
                Points
              </div>
              <p className="mt-1 font-display text-lg font-bold text-ink-primary">
                {studentProfile.loyaltyPoints} pts
              </p>
            </Link>

            <Link
              href="/notifications"
              className="rounded-2xl border border-border-subtle bg-surface-card p-3.5 no-underline transition-colors hover:border-brand-primary"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted">
                <Bell aria-hidden="true" className="size-3.5 text-brand-primary" />
                Alerts
              </div>
              <p className="mt-1 font-display text-lg font-bold text-ink-primary">
                {unreadCount} new
              </p>
            </Link>
          </div>
        </div>

        {/* Search + AI Assistant Shortcut */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-muted"
            />
            <Input
              aria-label="Search dishes, canteens, or categories"
              placeholder="Search chicken biryani, masala dosa, cold coffee, canteens..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button size="lg" asChild className="shrink-0">
            <Link href="/assistant">
              <Bot aria-hidden="true" className="size-4" />
              Ask AI Food Assistant
            </Link>
          </Button>
          <Button size="lg" variant="secondary" asChild className="shrink-0">
            <Link href="/discover">Full Discovery Filters</Link>
          </Button>
        </div>
      </section>

      {/* Active Order Strip if in progress */}
      {activeOrder ? (
        <Card className="flex flex-col justify-between gap-4 border-brand-primary/30 bg-brand-tint/40 p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-brand-primary text-brand-primary-foreground">
              <Clock aria-hidden="true" className="size-5" />
            </span>
            <div>
              <p className="text-xs font-bold text-brand-primary uppercase">
                Live Demo Order · {activeOrder.id}
              </p>
              <p className="text-sm font-semibold text-ink-primary">
                {activeOrder.vendorName} — Status:{" "}
                <span className="capitalize">{activeOrder.status.replaceAll("_", " ")}</span> (
                {activeOrder.estimatedReadyMins > 0
                  ? `~${activeOrder.estimatedReadyMins} min`
                  : "Ready at counter"}
                )
              </p>
            </div>
          </div>
          <Button size="sm" asChild>
            <Link href="/tracking">
              Track &amp; View DEMO QR
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          </Button>
        </Card>
      ) : null}

      {/* Category & Budget Filter Bar */}
      <section
        aria-label="Quick dish filters"
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex flex-wrap gap-2">
          {QUICK_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                category === cat
                  ? "border-brand-primary bg-brand-primary text-brand-primary-foreground"
                  : "border-border-subtle bg-surface-card text-ink-secondary hover:border-border-strong"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-ink-muted">Budget:</span>
          {(
            [
              { id: "all", label: "Any" },
              { id: "100", label: "Under ₹100" },
              { id: "150", label: "Under ₹150" },
            ] as const
          ).map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setMaxBudget(b.id)}
              className={`rounded-lg border px-2.5 py-1 font-semibold ${
                maxBudget === b.id
                  ? "border-brand-primary bg-brand-tint text-brand-primary"
                  : "border-border-subtle bg-surface-card text-ink-muted"
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </section>

      {/* Trending Campus Dishes */}
      <section aria-labelledby="trending-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame aria-hidden="true" className="size-5 text-brand-primary" />
            <h2 id="trending-heading" className="font-display text-2xl font-bold text-ink-primary">
              Trending on Campus
            </h2>
          </div>
          <Link href="/discover" className="text-xs font-semibold text-brand-primary">
            Explore all {filteredDishes.length} dishes →
          </Link>
        </div>

        {trendingDishes.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {trendingDishes.map((item) => (
              <DishCard key={item.id} item={item} vendor={eligibleVendorMap.get(item.vendorId)} />
            ))}
          </div>
        ) : (
          <Card className="text-center text-sm text-ink-muted">
            No dishes matched your current filters. Try clearing your search or switching budget
            cap.
          </Card>
        )}
      </section>

      {/* Nearby Approved Vendors */}
      <section aria-labelledby="vendors-heading" className="space-y-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 id="vendors-heading" className="font-display text-2xl font-bold text-ink-primary">
              Approved Vendors &amp; Queue Estimates
            </h2>
            <p className="text-xs text-ink-muted">
              Filtered automatically by {campus.shortName}&apos;s{" "}
              {campus.operatingMode.toUpperCase()} policy.
            </p>
          </div>
          <Link href="/campus" className="text-xs font-semibold text-brand-primary">
            Switch campus or zone →
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {eligibleVendors.map((v) => (
            <VendorCard key={v.id} vendor={v} campus={campus} />
          ))}
        </div>
      </section>

      {/* Affordable Meals + Group Order & Partner Matching Callouts */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-ink-primary">
              Affordable Meals (Under ₹100)
            </h2>
            <Badge variant="success">Budget-Friendly</Badge>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {budgetDishes.map((item) => (
              <DishCard
                key={item.id}
                item={item}
                vendor={eligibleVendorMap.get(item.vendorId)}
                compact
              />
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-4">
          <Card className="bg-surface-subtle/70">
            <div className="flex items-center gap-2 text-brand-primary">
              <Users aria-hidden="true" className="size-5" />
              <h3 className="font-display text-lg font-bold text-ink-primary">
                Order Together &amp; Save
              </h3>
            </div>
            <p className="mt-1.5 text-xs text-ink-muted">
              Match with verified-campus peers (phone numbers hidden) or launch a group cart with
              automatic per-person splits.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button size="sm" asChild>
                <Link href="/matching">Find Food Partner</Link>
              </Button>
              <Button size="sm" variant="secondary" asChild>
                <Link href="/group-order">Group Order</Link>
              </Button>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-2 text-brand-primary">
              <Tag aria-hidden="true" className="size-5" />
              <h3 className="font-display text-lg font-bold text-ink-primary">Student Offers</h3>
            </div>
            <ul className="mt-3 space-y-2.5 text-xs">
              {coupons.slice(0, 3).map((cpn) => (
                <li
                  key={cpn.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle p-2.5"
                >
                  <div>
                    <p className="font-mono font-bold text-brand-primary">{cpn.code}</p>
                    <p className="text-ink-muted">{cpn.title}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const ok = applyCoupon(cpn.code);
                      if (ok) {
                        toast.success(`Coupon ${cpn.code} applied to cart`);
                      } else {
                        toast.info(
                          `Add at least ${formatINR(cpn.minOrder)} to cart to use ${cpn.code}`
                        );
                      }
                    }}
                  >
                    Apply
                  </Button>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="border-brand-primary/25 bg-brand-tint/40">
            <div className="flex items-center gap-2 text-brand-primary">
              <Sparkles aria-hidden="true" className="size-4" />
              <span className="text-xs font-bold uppercase">Time-Aware Pick</span>
            </div>
            <p className="mt-1 text-sm font-semibold text-ink-primary">
              Only 15 min between lectures?
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Annapurna Tiffin House &amp; Chai Bytes Kiosk have &lt;10 min queues right now.
            </p>
            <Button size="sm" variant="secondary" asChild className="mt-3">
              <Link href="/discover?maxPrep=10">Filter &le;10 min prep →</Link>
            </Button>
          </Card>
        </div>
      </section>
    </div>
  );
}
