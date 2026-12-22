"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";

import { StatusPanel } from "@/components/feedback/status-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DishCard } from "@/components/ui/dish-card";
import { Input, Select } from "@/components/ui/input";
import { VendorCard } from "@/components/ui/vendor-card";
import { CAMPUS_MODE_INFO, getEligibleVendors } from "@/lib/services/policy-engine";
import { useCampusStore } from "@/stores/campus-store";
import type { DishCategory } from "@/types/campus";

const CATEGORIES: ("All" | DishCategory)[] = [
  "All",
  "Biryani",
  "South Indian",
  "Thalis & Bowls",
  "Rolls & Wraps",
  "Snacks",
  "Beverages",
  "Combos",
  "Pizza & Sharing",
  "Healthy",
];

export default function DiscoverPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 text-sm text-ink-muted">
          Loading campus discovery…
        </div>
      }
    >
      <DiscoverContent />
    </Suspense>
  );
}

function DiscoverContent() {
  const searchParams = useSearchParams();
  const initialMaxPrep = (() => {
    const raw = Number(searchParams.get("maxPrep"));
    return Number.isFinite(raw) && raw >= 5 && raw <= 40 ? raw : 40;
  })();

  const campuses = useCampusStore((s) => s.campuses);
  const selectedCampusId = useCampusStore((s) => s.selectedCampusId);
  const vendors = useCampusStore((s) => s.vendors);
  const menuItems = useCampusStore((s) => s.menuItems);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"All" | DishCategory>("All");
  const [maxPrice, setMaxPrice] = useState<number>(600);
  const [vegOnly, setVegOnly] = useState(false);
  const [minRating, setMinRating] = useState<number>(0);
  const [maxPrepMins, setMaxPrepMins] = useState<number>(initialMaxPrep);
  const [zoneId, setZoneId] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"popularity" | "price_asc" | "prep_asc">("popularity");

  const campus = campuses.find((c) => c.id === selectedCampusId) ?? campuses[0]!;
  const modeMeta = CAMPUS_MODE_INFO[campus.operatingMode];
  const eligibleVendors = useMemo(() => getEligibleVendors(vendors, campus), [vendors, campus]);
  const vendorMap = useMemo(
    () => new Map(eligibleVendors.map((v) => [v.id, v])),
    [eligibleVendors]
  );

  const filteredVendors = useMemo(() => {
    return eligibleVendors.filter((v) => {
      if (zoneId !== "all" && v.zoneId !== zoneId) return false;
      if (v.rating < minRating) return false;
      if (v.avgPrepMins > maxPrepMins) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          v.name.toLowerCase().includes(q) || v.cuisines.some((c) => c.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [eligibleVendors, zoneId, minRating, maxPrepMins, search]);

  const filteredDishes = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = menuItems.filter((item) => {
      const vendor = vendorMap.get(item.vendorId);
      if (!vendor) return false;
      if (zoneId !== "all" && vendor.zoneId !== zoneId) return false;
      if (category !== "All" && item.category !== category) return false;
      if (item.price > maxPrice) return false;
      if (vegOnly && item.dietary !== "veg" && item.dietary !== "vegan") return false;
      if (item.rating < minRating) return false;
      if (item.prepMins > maxPrepMins) return false;
      if (q) {
        return (
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          vendor.name.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "prep_asc") {
      return [...list].sort((a, b) => a.prepMins - b.prepMins);
    }
    return [...list].sort(
      (a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0) || b.rating - a.rating
    );
  }, [
    menuItems,
    vendorMap,
    zoneId,
    category,
    maxPrice,
    vegOnly,
    minRating,
    maxPrepMins,
    search,
    sortBy,
  ]);

  const resetFilters = () => {
    setSearch("");
    setCategory("All");
    setMaxPrice(600);
    setVegOnly(false);
    setMinRating(0);
    setMaxPrepMins(40);
    setZoneId("all");
    setSortBy("popularity");
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={campus.operatingMode === "open" ? "success" : "warning"}>
              {campus.shortName} · {modeMeta.label}
            </Badge>
            <Badge variant="neutral">{eligibleVendors.length} Approved Vendors</Badge>
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink-primary sm:text-4xl">
            Campus Food Discovery
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {modeMeta.policyRule} Filter by category, budget, veg preference, rating, prep time, and
            zone.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={resetFilters}>
          <RotateCcw aria-hidden="true" className="size-3.5" />
          Reset Filters
        </Button>
      </div>

      {/* Filter Panel */}
      <Card className="p-5">
        <div className="grid gap-4 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-muted"
            />
            <Input
              aria-label="Search dishes or restaurants"
              placeholder="Search biryani, dosa, momos, cafe..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="md:col-span-2">
            <Select
              aria-label="Category filter"
              value={category}
              onChange={(e) => setCategory(e.target.value as "All" | DishCategory)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>

          <div className="md:col-span-2">
            <Select
              aria-label="Campus zone filter"
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value)}
            >
              <option value="all">All Campus Zones</option>
              {campus.zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="md:col-span-2">
            <Select
              aria-label="Sort dishes by"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            >
              <option value="popularity">Sort: Popularity</option>
              <option value="price_asc">Sort: Price (Low → High)</option>
              <option value="prep_asc">Sort: Fastest Prep</option>
            </Select>
          </div>

          <div className="flex items-center md:col-span-2">
            <button
              type="button"
              aria-pressed={vegOnly}
              onClick={() => setVegOnly((v) => !v)}
              className={`flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                vegOnly
                  ? "border-emerald-700 bg-emerald-50 text-emerald-800 dark:border-emerald-400 dark:bg-emerald-950 dark:text-emerald-200"
                  : "border-border-strong bg-surface-card text-ink-secondary"
              }`}
            >
              <SlidersHorizontal aria-hidden="true" className="size-3.5" />
              Pure Veg Only
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-4 border-t border-border-subtle pt-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="price-range"
              className="flex justify-between text-xs font-semibold text-ink-secondary"
            >
              <span>Max Price</span>
              <span className="font-mono text-brand-primary">₹{maxPrice}</span>
            </label>
            <input
              id="price-range"
              type="range"
              min={40}
              max={600}
              step={10}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="mt-1.5 w-full accent-brand-primary"
            />
          </div>

          <div>
            <label
              htmlFor="prep-range"
              className="flex justify-between text-xs font-semibold text-ink-secondary"
            >
              <span>Max Preparation Time</span>
              <span className="font-mono text-brand-primary">{maxPrepMins} min</span>
            </label>
            <input
              id="prep-range"
              type="range"
              min={5}
              max={40}
              step={1}
              value={maxPrepMins}
              onChange={(e) => setMaxPrepMins(Number(e.target.value))}
              className="mt-1.5 w-full accent-brand-primary"
            />
          </div>

          <div>
            <label
              htmlFor="rating-select"
              className="mb-1 block text-xs font-semibold text-ink-secondary"
            >
              Minimum Rating
            </label>
            <Select
              id="rating-select"
              value={String(minRating)}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="min-h-9 py-1 text-xs"
            >
              <option value="0">Any rating</option>
              <option value="4.3">4.3★ &amp; above</option>
              <option value="4.6">4.6★ &amp; above</option>
              <option value="4.8">4.8★ &amp; above</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* Dishes Result Grid */}
      <section aria-labelledby="dishes-result-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2
            id="dishes-result-heading"
            className="font-display text-2xl font-bold text-ink-primary"
          >
            Matching Dishes ({filteredDishes.length})
          </h2>
          <span className="text-xs text-ink-muted">
            DEMO DATA · Live cart &amp; stock connected
          </span>
        </div>

        {filteredDishes.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredDishes.map((item) => (
              <DishCard key={item.id} item={item} vendor={vendorMap.get(item.vendorId)} />
            ))}
          </div>
        ) : (
          <StatusPanel
            tone="empty"
            title="No dishes match these filters"
            description="Try expanding your price ceiling, disabling Pure Veg, or switching campus mode in Admin."
            actionLabel="Reset All Filters"
            onAction={resetFilters}
          />
        )}
      </section>

      {/* Matching Vendors */}
      <section aria-labelledby="vendors-result-heading" className="space-y-4">
        <h2
          id="vendors-result-heading"
          className="font-display text-2xl font-bold text-ink-primary"
        >
          Eligible Vendors ({filteredVendors.length})
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredVendors.map((v) => (
            <VendorCard key={v.id} vendor={v} campus={campus} />
          ))}
        </div>
      </section>
    </div>
  );
}
