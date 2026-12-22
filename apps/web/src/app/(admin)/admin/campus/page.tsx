"use client";

import Link from "next/link";
import { useState } from "react";
import { Plus, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { CampusZoneMap } from "@/components/charts/campus-zone-map";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { AdminHeader } from "@/features/admin/admin-header";
import { CAMPUS_MODE_INFO, getEligibleVendors } from "@/lib/services/policy-engine";
import { useCampusStore } from "@/stores/campus-store";
import type { CampusOperatingMode, CampusZone } from "@/types/campus";

const MODES: CampusOperatingMode[] = ["closed", "restricted", "open"];

export default function AdminCampusPage() {
  const campuses = useCampusStore((s) => s.campuses);
  const selectedCampusId = useCampusStore((s) => s.selectedCampusId);
  const vendors = useCampusStore((s) => s.vendors);
  const setCampusMode = useCampusStore((s) => s.setCampusMode);
  const addPickupZone = useCampusStore((s) => s.addPickupZone);

  const campus = campuses.find((c) => c.id === selectedCampusId) ?? campuses[0]!;
  const eligibleVendors = getEligibleVendors(vendors, campus);

  const [zoneName, setZoneName] = useState("");
  const [zoneType, setZoneType] = useState<CampusZone["type"]>("academic");
  const [zoneDesc, setZoneDesc] = useState("");

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6">
      <AdminHeader
        title="Campus Configuration &amp; Operating Modes"
        subtitle="Switch between Closed, Restricted, and Open campus modes to test live vendor &amp; checkout policy filtering."
        actions={
          <Button variant="secondary" asChild>
            <Link href="/discover">Test Impact in Discovery →</Link>
          </Button>
        }
      />

      {/* Three Operating Modes */}
      <section className="grid gap-4 md:grid-cols-3">
        {MODES.map((m) => {
          const info = CAMPUS_MODE_INFO[m];
          const active = campus.operatingMode === m;
          return (
            <button
              key={m}
              type="button"
              onClick={() => {
                setCampusMode(campus.id, m);
                toast.success(`${campus.shortName} switched to ${info.label} mode`);
              }}
              className={`flex flex-col justify-between rounded-2xl border p-5 text-left transition-all ${
                active
                  ? "border-brand-primary bg-brand-tint/60 shadow-sm"
                  : "border-border-subtle bg-surface-card hover:border-border-strong"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-brand-primary uppercase">
                    {m} CAMPUS
                  </span>
                  {active ? (
                    <Badge variant="success">
                      <ShieldCheck aria-hidden="true" className="size-3" />
                      Active
                    </Badge>
                  ) : null}
                </div>
                <h2 className="mt-2 font-display text-xl font-bold text-ink-primary">
                  {info.label}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{info.summary}</p>
              </div>
              <p className="mt-4 border-t border-border-subtle pt-3 text-[11px] font-semibold text-ink-muted">
                {info.policyRule}
              </p>
            </button>
          );
        })}
      </section>

      <div className="rounded-2xl border border-border-subtle bg-surface-subtle/70 p-4 text-xs text-ink-secondary">
        <strong>Live Impact Summary:</strong> Under{" "}
        <strong>{campus.operatingMode.toUpperCase()}</strong> mode, {eligibleVendors.length} of{" "}
        {vendors.filter((v) => v.approvalStatus === "approved").length} approved vendors are
        discoverable for {campus.name}. Note: backend enforcement is required in production;
        frontend filtering is a demonstration.
      </div>

      {/* Pickup Zones & Delivery Map */}
      <Card>
        <CardHeader>
          <CardTitle>Approved Pickup Zones &amp; Gate Handoff Topology</CardTitle>
          <CardDescription>
            Manage campus delivery &amp; pickup coordinates ({campus.operatingHours}).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <CampusZoneMap campus={campus} />

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!zoneName.trim()) return;
              addPickupZone(campus.id, {
                name: zoneName.trim(),
                type: zoneType,
                description: zoneDesc.trim() || "Approved campus pickup shelf",
                coordinates: {
                  x: Math.floor(25 + Math.random() * 50),
                  y: Math.floor(22 + Math.random() * 52),
                },
              });
              setZoneName("");
              setZoneDesc("");
              toast.success(`Added pickup zone to ${campus.shortName}`);
            }}
            className="grid gap-3 border-t border-border-subtle pt-5 sm:grid-cols-4"
          >
            <Input
              aria-label="New zone name"
              placeholder="e.g. Lecture Hall B Shelf"
              value={zoneName}
              onChange={(e) => setZoneName(e.target.value)}
              required
            />
            <Select
              aria-label="Zone type"
              value={zoneType}
              onChange={(e) => setZoneType(e.target.value as CampusZone["type"])}
            >
              <option value="academic">Academic Block</option>
              <option value="hostel">Hostel Zone</option>
              <option value="food_court">Food Court</option>
              <option value="gate">External Gate</option>
            </Select>
            <Input
              aria-label="Zone instructions"
              placeholder="Collection instructions..."
              value={zoneDesc}
              onChange={(e) => setZoneDesc(e.target.value)}
            />
            <Button type="submit">
              <Plus aria-hidden="true" className="size-4" />
              Add Pickup Zone
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
