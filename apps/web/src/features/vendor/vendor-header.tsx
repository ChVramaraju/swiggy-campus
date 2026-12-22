"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown, Store } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/input";
import { useCampusStore } from "@/stores/campus-store";

interface VendorHeaderProps {
  title: string;
  subtitle: string;
  actions?: ReactNode;
}

export function VendorHeader({ title, subtitle, actions }: VendorHeaderProps) {
  const vendors = useCampusStore((s) => s.vendors);
  const activeVendorId = useCampusStore((s) => s.activeVendorId);
  const setActiveVendorId = useCampusStore((s) => s.setActiveVendorId);
  const [filterApprovedOnly] = useState(true);

  const selectable = filterApprovedOnly
    ? vendors.filter((v) => v.approvalStatus === "approved")
    : vendors;

  return (
    <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-end">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent">
            <Store aria-hidden="true" className="size-3.5" />
            VENDOR OPERATIONS PORTAL
          </Badge>
          <Badge variant="warning">DEMO STATE</Badge>
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink-primary">{title}</h1>
        <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative">
          <Select
            aria-label="Active vendor kitchen"
            value={activeVendorId}
            onChange={(e) => setActiveVendorId(e.target.value)}
            className="min-w-56 pr-8"
          >
            {selectable.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} ({v.avgPrepMins}m avg)
              </option>
            ))}
          </Select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-muted"
          />
        </div>
        {actions}
      </div>
    </div>
  );
}
