"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { VendorHeader } from "@/features/vendor/vendor-header";
import { VENDOR_HOURLY_ORDERS } from "@/lib/demo/seed";

const POPULAR_DISHES_DATA = [
  { dish: "Chicken Biryani", orders: 142 },
  { dish: "Masala Dosa", orders: 128 },
  { dish: "Paneer Biryani", orders: 96 },
  { dish: "Chai (2 cups)", orders: 184 },
  { dish: "Veg Thali", orders: 88 },
];

export default function VendorAnalyticsPage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6">
      <VendorHeader
        title="Vendor Analytics &amp; Demand Trends"
        subtitle="Simulated hourly revenue, popular dishes, cancellation rate, and campus preference mix."
      />

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard label="Weekly Orders (DEMO)" value="454" trend="+18%" />
        <StatCard label="Cancellation Rate" value="1.8%" hint="Below 3% SLA target" />
        <StatCard label="Repeat Student Rate" value="68%" hint="Returning weekly diners" />
        <StatCard label="Peak Window" value="12–2 PM" hint="38% of daily volume" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Revenue Trend by Hour (₹)</CardTitle>
            <CardDescription>Simulated daily kitchen turnover profile</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height={280} minWidth={0}>
              <LineChart data={VENDOR_HOURLY_ORDERS}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="hour" tick={{ fontSize: 12 }} stroke="var(--text-muted)" />
                <YAxis tick={{ fontSize: 12 }} stroke="var(--text-muted)" />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#cf4300"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Popular Campus Dishes</CardTitle>
            <CardDescription>Units sold across simulated weekly campus sessions</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height={280} minWidth={0}>
              <BarChart data={POPULAR_DISHES_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="dish" tick={{ fontSize: 11 }} stroke="var(--text-muted)" />
                <YAxis tick={{ fontSize: 12 }} stroke="var(--text-muted)" />
                <Tooltip />
                <Bar dataKey="orders" fill="#fc8019" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
