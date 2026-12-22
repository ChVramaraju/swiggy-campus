"use client";

import { ShieldCheck, Ticket } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminHeader } from "@/features/admin/admin-header";
import { useCampusStore } from "@/stores/campus-store";

export default function AdminPoliciesPage() {
  const campuses = useCampusStore((s) => s.campuses);
  const selectedCampusId = useCampusStore((s) => s.selectedCampusId);
  const toggleMealExchangeAuth = useCampusStore((s) => s.toggleMealExchangeAuth);

  const campus = campuses.find((c) => c.id === selectedCampusId) ?? campuses[0]!;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <AdminHeader
        title="Campus Policies &amp; Rules"
        subtitle="Manage vendor eligibility, operating hours, pickup rules, and institutional pilot permissions."
      />

      <div className="grid gap-5 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-brand-primary">
              <ShieldCheck aria-hidden="true" className="size-5" />
              <CardTitle>Campus Access &amp; Fulfilment Policy</CardTitle>
            </div>
            <CardDescription>{campus.name}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between rounded-xl bg-surface-subtle p-3">
              <span className="text-ink-muted">Operating Hours</span>
              <span className="font-semibold text-ink-primary">{campus.operatingHours}</span>
            </div>
            <div className="flex justify-between rounded-xl bg-surface-subtle p-3">
              <span className="text-ink-muted">Student Eligibility</span>
              <span className="font-semibold text-ink-primary">Campus ID Verification (DEMO)</span>
            </div>
            <div className="rounded-xl bg-surface-subtle p-3 text-xs text-ink-secondary">
              {campus.deliveryRules}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-brand-primary">
                <Ticket aria-hidden="true" className="size-5" />
                <CardTitle>Meal Entitlement Exchange Gate</CardTitle>
              </div>
              <Badge variant={campus.mealExchangeAuthorized ? "success" : "error"}>
                {campus.mealExchangeAuthorized ? "Authorised" : "Disabled"}
              </Badge>
            </div>
            <CardDescription>
              This feature is available only when the institution and mess operator authorise
              entitlement transfers.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-ink-muted">
              Toggling this policy gate updates{" "}
              <code className="rounded bg-surface-subtle px-1 py-0.5 font-mono text-[11px]">
                /campus#meal-exchange
              </code>{" "}
              immediately so students can or cannot request meal token transfers.
            </p>
            <Button
              variant={campus.mealExchangeAuthorized ? "secondary" : "primary"}
              onClick={() => {
                toggleMealExchangeAuth(campus.id);
                toast.success(`Updated meal exchange authorization for ${campus.shortName}`);
              }}
            >
              {campus.mealExchangeAuthorized
                ? "Disable Meal Token Exchange"
                : "Authorise Pilot Meal Exchange"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
