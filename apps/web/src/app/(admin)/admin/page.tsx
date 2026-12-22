"use client";

import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Building,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { AdminHeader } from "@/features/admin/admin-header";
import { ADMIN_WEEKLY_DEMAND } from "@/lib/demo/seed";
import { CAMPUS_MODE_INFO, getEligibleVendors } from "@/lib/services/policy-engine";
import { useCampusStore } from "@/stores/campus-store";

export default function AdminOverviewPage() {
  const campuses = useCampusStore((s) => s.campuses);
  const selectedCampusId = useCampusStore((s) => s.selectedCampusId);
  const vendors = useCampusStore((s) => s.vendors);
  const orders = useCampusStore((s) => s.orders);
  const reports = useCampusStore((s) => s.reports);

  const campus = campuses.find((c) => c.id === selectedCampusId) ?? campuses[0]!;
  const eligibleVendors = getEligibleVendors(vendors, campus);
  const pendingVendors = vendors.filter((v) => v.approvalStatus === "pending");
  const modeMeta = CAMPUS_MODE_INFO[campus.operatingMode];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6">
      <AdminHeader
        title={`${campus.name} — Administration`}
        subtitle="Institutional campus food governance, vendor approvals, pickup zones, and aggregate analytics."
        actions={
          <Button asChild>
            <Link href="/admin/campus">
              Configure Campus Mode
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Students (Demo Data)"
          value={campus.studentCountDemo.toLocaleString()}
          hint={`${campus.zones.length} active campus pickup zones`}
          icon={<Users className="size-5" />}
        />
        <StatCard
          label="Eligible Vendors"
          value={eligibleVendors.length}
          hint={`${pendingVendors.length} pending application(s)`}
          icon={<Store className="size-5" />}
        />
        <StatCard
          label="Total Demo Orders"
          value={418 + orders.length}
          hint="Weekly campus aggregate + live session"
          icon={<ShoppingBag className="size-5" />}
          trend="+11%"
        />
        <StatCard
          label="Campus Mode"
          value={modeMeta.shortLabel}
          hint={modeMeta.policyRule}
          icon={<ShieldCheck className="size-5" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Weekly Campus Food Demand (DEMO)</CardTitle>
            <CardDescription>
              Internal canteens vs. external gate orders vs. student group splits
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height={280} minWidth={0}>
              <BarChart data={ADMIN_WEEKLY_DEMAND}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="var(--text-muted)" />
                <YAxis tick={{ fontSize: 12 }} stroke="var(--text-muted)" />
                <Tooltip />
                <Bar
                  dataKey="internal"
                  name="Internal Canteens"
                  fill="#cf4300"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="external"
                  name="External Partners"
                  fill="#fc8019"
                  radius={[4, 4, 0, 0]}
                />
                <Bar dataKey="group" name="Group Orders" fill="#15803d" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-5 lg:col-span-5">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Active Operating Policy</CardTitle>
                <Badge variant="accent">{modeMeta.label}</Badge>
              </div>
              <CardDescription>{modeMeta.summary}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <p className="rounded-xl bg-surface-subtle p-3 text-ink-secondary">
                <strong>Security Principle:</strong> Client-side mode filtering demonstrates the UX;
                production enforcement happens strictly in FastAPI policy guards &amp; PostgreSQL
                RLS.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" asChild>
                  <Link href="/admin/campus">Switch Mode</Link>
                </Button>
                <Button size="sm" variant="secondary" asChild>
                  <Link href="/admin/vendors">Review Vendors ({pendingVendors.length})</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Governance Queues</CardTitle>
                <Activity aria-hidden="true" className="size-4 text-brand-primary" />
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              <Link
                href="/admin/vendors"
                className="flex items-center justify-between rounded-xl border border-border-subtle p-3 no-underline hover:border-brand-primary"
              >
                <span className="inline-flex items-center gap-2 font-semibold text-ink-primary">
                  <Building aria-hidden="true" className="size-4 text-brand-primary" />
                  Pending vendor applications
                </span>
                <Badge variant="warning">{pendingVendors.length}</Badge>
              </Link>
              <Link
                href="/admin/users"
                className="flex items-center justify-between rounded-xl border border-border-subtle p-3 no-underline hover:border-brand-primary"
              >
                <span className="font-semibold text-ink-primary">
                  Open safety &amp; matching reports
                </span>
                <Badge variant="neutral">{reports.filter((r) => r.status === "open").length}</Badge>
              </Link>
              <Link
                href="/admin/reports"
                className="flex items-center justify-between rounded-xl border border-border-subtle p-3 no-underline hover:border-brand-primary"
              >
                <span className="font-semibold text-ink-primary">Export CSV Demo Report</span>
                <span className="font-semibold text-brand-primary">Download →</span>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
