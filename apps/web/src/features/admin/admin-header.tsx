"use client";

import type { ReactNode } from "react";
import { LayoutDashboard } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/input";
import { useCampusStore } from "@/stores/campus-store";

interface AdminHeaderProps {
  title: string;
  subtitle: string;
  actions?: ReactNode;
}

export function AdminHeader({ title, subtitle, actions }: AdminHeaderProps) {
  const campuses = useCampusStore((s) => s.campuses);
  const selectedCampusId = useCampusStore((s) => s.selectedCampusId);
  const selectCampus = useCampusStore((s) => s.selectCampus);

  return (
    <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-end">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent">
            <LayoutDashboard aria-hidden="true" className="size-3.5" />
            COLLEGE ADMIN PORTAL
          </Badge>
          <Badge variant="warning">DEMO GOVERNANCE</Badge>
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink-primary">{title}</h1>
        <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <Select
          aria-label="Administered campus"
          value={selectedCampusId}
          onChange={(e) => selectCampus(e.target.value)}
          className="w-auto min-w-52"
        >
          {campuses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.operatingMode.toUpperCase()})
            </option>
          ))}
        </Select>
        {actions}
      </div>
    </div>
  );
}
