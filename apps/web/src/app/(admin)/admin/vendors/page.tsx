"use client";

import Image from "next/image";
import { Check, PauseCircle, XCircle } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AdminHeader } from "@/features/admin/admin-header";
import { useCampusStore } from "@/stores/campus-store";

export default function AdminVendorsPage() {
  const vendors = useCampusStore((s) => s.vendors);
  const approveVendor = useCampusStore((s) => s.approveVendor);
  const suspendVendor = useCampusStore((s) => s.suspendVendor);
  const rejectVendor = useCampusStore((s) => s.rejectVendor);

  const pending = vendors.filter((v) => v.approvalStatus === "pending");
  const activeOrSuspended = vendors.filter((v) => v.approvalStatus !== "pending");

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6">
      <AdminHeader
        title="Vendor Approval &amp; Directory"
        subtitle="Review pending campus kiosks/external partners or suspend/re-approve existing vendors."
      />

      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-ink-primary">
          Pending Applications ({pending.length})
        </h2>
        {pending.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {pending.map((v) => (
              <Card key={v.id} className="flex gap-4 p-4">
                <div className="relative size-24 shrink-0 overflow-hidden rounded-xl">
                  <Image
                    src={v.coverImage}
                    alt={v.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-ink-primary">
                        {v.name}
                      </h3>
                      <Badge variant="warning">Pending</Badge>
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">{v.description}</p>
                    <p className="mt-1 font-mono text-[11px] text-ink-secondary">
                      Type: {v.type.replace("_", " ")} · Hours: {v.openHours}
                    </p>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        approveVendor(v.id);
                        toast.success(`Approved ${v.name}! Now eligible in Discovery.`);
                      }}
                    >
                      <Check aria-hidden="true" className="size-3.5" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        rejectVendor(v.id);
                        toast.info(`Rejected ${v.name} application`);
                      }}
                    >
                      <XCircle aria-hidden="true" className="size-3.5 text-status-error" />
                      Reject
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="text-sm text-ink-muted">No pending vendor applications.</Card>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-ink-primary">
          Onboarded Campus &amp; External Vendors ({activeOrSuspended.length})
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {activeOrSuspended.map((v) => (
            <Card key={v.id} className="flex flex-col justify-between gap-3 p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-ink-primary">{v.name}</h3>
                  <Badge variant={v.approvalStatus === "approved" ? "success" : "error"}>
                    {v.approvalStatus}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-ink-muted">{v.tagline}</p>
                <p className="mt-2 font-mono text-[11px] text-ink-secondary">
                  {v.type.replace("_", " ")} · {v.rating}★ · {v.avgPrepMins}m avg
                </p>
              </div>
              <div className="flex gap-2 border-t border-border-subtle pt-3">
                {v.approvalStatus === "approved" ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      suspendVendor(v.id);
                      toast.warning(`Suspended ${v.name}`);
                    }}
                  >
                    <PauseCircle aria-hidden="true" className="size-3.5" />
                    Suspend
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => {
                      approveVendor(v.id);
                      toast.success(`Re-approved ${v.name}`);
                    }}
                  >
                    Re-approve
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
