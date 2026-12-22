"use client";

import { Download } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminHeader } from "@/features/admin/admin-header";
import { downloadCsv, formatINR } from "@/lib/utils/format";
import { useCampusStore } from "@/stores/campus-store";

export default function AdminReportsPage() {
  const campuses = useCampusStore((s) => s.campuses);
  const selectedCampusId = useCampusStore((s) => s.selectedCampusId);
  const vendors = useCampusStore((s) => s.vendors);
  const orders = useCampusStore((s) => s.orders);

  const campus = campuses.find((c) => c.id === selectedCampusId) ?? campuses[0]!;

  const handleDownloadCsv = () => {
    const headers = [
      "Campus",
      "OperatingMode",
      "VendorName",
      "VendorType",
      "ApprovalStatus",
      "AvgPrepMins",
      "Rating",
      "DemoQueue",
    ];
    const rows = vendors.map((v) => [
      campus.name,
      campus.operatingMode,
      v.name,
      v.type,
      v.approvalStatus,
      v.avgPrepMins,
      v.rating,
      v.queueCount,
    ]);
    downloadCsv(`swiggy-campus-${campus.id}-demo-report.csv`, headers, rows);
    toast.success("Downloaded DEMO campus performance CSV");
  };

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <AdminHeader
        title="Institutional Reports &amp; CSV Export"
        subtitle="Export simulated campus governance and vendor performance metrics for review."
        actions={
          <Button onClick={handleDownloadCsv}>
            <Download aria-hidden="true" className="size-4" />
            Download CSV Demo Report
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Vendor Performance Summary ({campus.shortName})</CardTitle>
          <CardDescription>Snapshot included in the downloadable CSV report</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b border-border-subtle bg-surface-subtle/60 text-xs text-ink-muted uppercase">
              <tr>
                <th scope="col" className="px-5 py-3">
                  Vendor
                </th>
                <th scope="col" className="px-5 py-3">
                  Type
                </th>
                <th scope="col" className="px-5 py-3">
                  Status
                </th>
                <th scope="col" className="px-5 py-3">
                  Avg Prep
                </th>
                <th scope="col" className="px-5 py-3">
                  Rating
                </th>
                <th scope="col" className="px-5 py-3">
                  Session Orders
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {vendors.map((v) => {
                const sessionOrders = orders.filter((o) => o.vendorId === v.id);
                const gmv = sessionOrders.reduce((s, o) => s + o.total, 0);
                return (
                  <tr key={v.id}>
                    <td className="px-5 py-3 font-semibold text-ink-primary">{v.name}</td>
                    <td className="px-5 py-3 text-xs text-ink-muted">{v.type.replace("_", " ")}</td>
                    <td className="px-5 py-3 text-xs capitalize">{v.approvalStatus}</td>
                    <td className="px-5 py-3 font-mono">{v.avgPrepMins} min</td>
                    <td className="px-5 py-3 font-mono">{v.rating.toFixed(1)}</td>
                    <td className="px-5 py-3 font-mono">
                      {sessionOrders.length} ({formatINR(gmv)})
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
