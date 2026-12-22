"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { AdminHeader } from "@/features/admin/admin-header";
import { ADMIN_CATEGORY_SHARE, ADMIN_WEEKLY_DEMAND } from "@/lib/demo/seed";

const COLORS = ["#cf4300", "#fc8019", "#15803d", "#2563eb", "#b45309"];

export default function AdminAnalyticsPage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6">
      <AdminHeader
        title="Campus Food Analytics"
        subtitle="Aggregate demand, category split, peak congestion windows, and waste-reduction indicators (DEMO)."
      />

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard label="Weekly Orders" value="3,892" trend="+16%" />
        <StatCard label="Group Share" value="19.4%" hint="Orders split across 2+ peers" />
        <StatCard label="Peak Period" value="12:30 PM" hint="Queue balancing active" />
        <StatCard label="Mess Token Reuse" value="94%" hint="Where pilot authorised" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Order Volume by Channel</CardTitle>
            <CardDescription>Daily internal, external, and group order mix</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height={280} minWidth={0}>
              <BarChart data={ADMIN_WEEKLY_DEMAND}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="var(--text-muted)" />
                <YAxis tick={{ fontSize: 12 }} stroke="var(--text-muted)" />
                <Tooltip />
                <Bar dataKey="internal" stackId="a" fill="#cf4300" />
                <Bar dataKey="external" stackId="a" fill="#fc8019" />
                <Bar dataKey="group" stackId="a" fill="#15803d" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Popular Campus Categories (%)</CardTitle>
            <CardDescription>Simulated weekly dish category distribution</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height={280} minWidth={0}>
              <PieChart>
                <Pie
                  data={ADMIN_CATEGORY_SHARE}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label={({ name, value }) => `${name} (${value}%)`}
                >
                  {ADMIN_CATEGORY_SHARE.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
