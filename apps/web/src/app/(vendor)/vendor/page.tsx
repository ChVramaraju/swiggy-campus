"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  IndianRupee,
  ShoppingBag,
  Star,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { VendorHeader } from "@/features/vendor/vendor-header";
import { VENDOR_HOURLY_ORDERS } from "@/lib/demo/seed";
import { formatINR } from "@/lib/utils/format";
import { useCampusStore } from "@/stores/campus-store";

export default function VendorOverviewPage() {
  const vendors = useCampusStore((s) => s.vendors);
  const activeVendorId = useCampusStore((s) => s.activeVendorId);
  const orders = useCampusStore((s) => s.orders);
  const menuItems = useCampusStore((s) => s.menuItems);
  const suggestions = useCampusStore((s) => s.suggestions);

  const vendor = vendors.find((v) => v.id === activeVendorId) ?? vendors[0]!;
  const vendorOrders = orders.filter((o) => o.vendorId === vendor.id);
  const allActiveOrders = orders.filter(
    (o) => o.status !== "collected" && o.status !== "cancelled" && o.status !== "rejected"
  );
  const revenueToday =
    4280 + vendorOrders.reduce((sum, o) => sum + (o.status !== "rejected" ? o.total : 0), 0);
  const totalOrdersCount = 34 + vendorOrders.length;
  const avgOrderVal = Math.round(revenueToday / Math.max(1, totalOrdersCount));
  const lowStockItems = menuItems.filter(
    (m) => m.vendorId === vendor.id && m.stock <= m.lowStockThreshold
  );

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6">
      <VendorHeader
        title={`${vendor.name} — Kitchen Overview`}
        subtitle="Real-time demo kitchen telemetry, active queue capacity, and student Food Pulse demand."
        actions={
          <Button asChild>
            <Link href="/vendor/orders">
              Manage Orders ({allActiveOrders.length} active)
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </Button>
        }
      />

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="Today's Orders"
          value={totalOrdersCount}
          hint="Seeded + live session orders"
          icon={<ShoppingBag className="size-5" />}
          trend="+14% demo"
        />
        <StatCard
          label="Today's Revenue"
          value={formatINR(revenueToday)}
          hint="Simulated gross volume"
          icon={<IndianRupee className="size-5" />}
        />
        <StatCard
          label="Avg Order Value"
          value={formatINR(avgOrderVal)}
          hint="Includes combos & group splits"
          icon={<TrendingUp className="size-5" />}
        />
        <StatCard
          label="Avg Prep Time"
          value={`${vendor.avgPrepMins} min`}
          hint={`${vendor.queueCount} in current queue`}
          icon={<Clock className="size-5" />}
        />
        <StatCard
          label="Customer Rating"
          value={`${vendor.rating.toFixed(1)} ★`}
          hint={`${vendor.ratingCount} campus reviews`}
          icon={<Star className="size-5" />}
        />
      </div>

      {/* Kitchen Queue & Hourly Demand */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Hourly Order &amp; Revenue Curve (DEMO)</CardTitle>
            <CardDescription>Peak campus rushes occur at 12–2 PM and 8–9:30 PM.</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height={280} minWidth={0}>
              <AreaChart data={VENDOR_HOURLY_ORDERS}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="hour" tick={{ fontSize: 12 }} stroke="var(--text-muted)" />
                <YAxis tick={{ fontSize: 12 }} stroke="var(--text-muted)" />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="orders"
                  stroke="#cf4300"
                  fill="#fc8019"
                  fillOpacity={0.22}
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-5 lg:col-span-5">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Queue &amp; Capacity</CardTitle>
                <Badge
                  variant={
                    vendor.queueLevel === "low"
                      ? "success"
                      : vendor.queueLevel === "moderate"
                        ? "warning"
                        : "error"
                  }
                >
                  {vendor.queueLevel.toUpperCase()} LOAD
                </Badge>
              </div>
              <CardDescription>
                Live kitchen load directly updates student ETA estimates.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                  <Users aria-hidden="true" className="size-4 text-brand-primary" />
                  Kitchen Utilization
                </span>
                <span className="font-mono font-bold">{vendor.kitchenCapacityPct}%</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-surface-subtle">
                <div
                  className="h-full rounded-full bg-brand-primary transition-all"
                  style={{ width: `${vendor.kitchenCapacityPct}%` }}
                />
              </div>
              <p className="text-xs text-ink-muted">
                Peak Hours: 12:15 PM – 2:00 PM · Active queue: {vendor.queueCount} tickets
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Low-Stock Warnings</CardTitle>
                <Link href="/vendor/inventory" className="text-xs font-semibold text-brand-primary">
                  Restock →
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {lowStockItems.length > 0 ? (
                lowStockItems.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-xl border border-status-warning-border bg-status-warning-bg p-3 text-xs text-status-warning"
                  >
                    <span className="inline-flex items-center gap-2 font-semibold">
                      <AlertTriangle aria-hidden="true" className="size-4" />
                      {m.name}
                    </span>
                    <span className="font-mono font-bold">{m.stock} left</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-ink-muted">
                  All menu items for {vendor.name} have healthy demo stock levels.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Food Pulse Demand Signals</CardTitle>
              <CardDescription>
                Interest votes from students (non-binding demand signal, not confirmed orders).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              {suggestions.slice(0, 3).map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl bg-surface-subtle/60 px-3 py-2"
                >
                  <span className="font-semibold text-ink-primary">{s.dishName}</span>
                  <Badge variant="accent">{s.votes} votes</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
