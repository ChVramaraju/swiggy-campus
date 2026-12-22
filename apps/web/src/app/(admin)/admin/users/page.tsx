"use client";

import { ShieldAlert } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminHeader } from "@/features/admin/admin-header";
import { formatRelativeTime } from "@/lib/utils/format";
import { useCampusStore } from "@/stores/campus-store";

export default function AdminUsersPage() {
  const reports = useCampusStore((s) => s.reports);
  const resolveModerationReport = useCampusStore((s) => s.resolveModerationReport);
  const partners = useCampusStore((s) => s.partners);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6">
      <AdminHeader
        title="Student Verification &amp; Safety Moderation"
        subtitle="Audit matching moderation reports and fictional student session states without exposing PII."
      />

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 text-brand-primary">
            <ShieldAlert aria-hidden="true" className="size-5" />
            <CardTitle>Matching Safety Reports ({reports.length})</CardTitle>
          </div>
          <CardDescription>
            Reports filed from Student Food Partner Matching appear here for admin review.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {reports.map((rep) => (
            <div
              key={rep.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-border-subtle p-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-ink-muted">{rep.id}</span>
                  <span className="font-semibold text-ink-primary">Target: {rep.targetName}</span>
                  <Badge
                    variant={
                      rep.status === "resolved"
                        ? "success"
                        : rep.status === "reviewed"
                          ? "warning"
                          : "error"
                    }
                  >
                    {rep.status}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-ink-secondary">{rep.reason}</p>
                <p className="mt-0.5 text-[11px] text-ink-muted">
                  Reporter: {rep.reporter} · {formatRelativeTime(rep.timestamp)}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={rep.status === "resolved"}
                  onClick={() => {
                    resolveModerationReport(rep.id, "resolved");
                    toast.success(`Report ${rep.id} marked resolved`);
                  }}
                >
                  Mark Resolved
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Demo Matching Pool Overview</CardTitle>
          <CardDescription>
            Privacy-minimised view (phone numbers omitted by design)
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {partners.map((p) => (
            <div key={p.id} className="rounded-xl border border-border-subtle p-3 text-xs">
              <p className="font-bold text-ink-primary">{p.name}</p>
              <p className="text-ink-muted">
                {p.department} · {p.hostelZone}
              </p>
              <Badge variant="neutral" className="mt-2">
                Status: {p.requestStatus}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
