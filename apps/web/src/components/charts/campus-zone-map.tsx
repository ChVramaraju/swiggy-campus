"use client";

import { useState } from "react";
import { Building2, DoorOpen, Home, MapPin, UtensilsCrossed } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";
import type { Campus, CampusZone } from "@/types/campus";

interface CampusZoneMapProps {
  campus: Campus;
  selectedZoneId?: string;
  onSelectZone?: (zoneId: string) => void;
  className?: string;
}

const ZONE_META: Record<CampusZone["type"], { color: string; label: string }> = {
  food_court: { color: "#cf4300", label: "Food Court" },
  hostel: { color: "#2563eb", label: "Hostel Zone" },
  academic: { color: "#15803d", label: "Academic Block" },
  gate: { color: "#b45309", label: "External Gate" },
};

export function CampusZoneMap({
  campus,
  selectedZoneId,
  onSelectZone,
  className,
}: CampusZoneMapProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const activeZone =
    campus.zones.find((z) => z.id === (hoveredId ?? selectedZoneId)) ?? campus.zones[0];

  const renderIcon = (type: CampusZone["type"]) => {
    if (type === "hostel") return <Home aria-hidden="true" className="size-3.5" />;
    if (type === "academic") return <Building2 aria-hidden="true" className="size-3.5" />;
    if (type === "gate") return <DoorOpen aria-hidden="true" className="size-3.5" />;
    return <UtensilsCrossed aria-hidden="true" className="size-3.5" />;
  };

  return (
    <div className={cn("grid gap-4 lg:grid-cols-5", className)}>
      <div className="relative overflow-hidden rounded-2xl border border-border-subtle bg-surface-subtle p-3 lg:col-span-3">
        <div className="mb-2 flex items-center justify-between text-xs text-ink-muted">
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink-primary">
            <MapPin aria-hidden="true" className="size-3.5 text-brand-primary" />
            {campus.name} — Zone Diagram
          </span>
          <Badge variant="warning" className="px-2 py-0.5 text-[10px]">
            DEMO COORDINATES
          </Badge>
        </div>

        <svg
          role="img"
          aria-label={`Interactive zone diagram for ${campus.name}`}
          viewBox="0 0 100 92"
          className="aspect-[10/8] w-full rounded-xl border border-border-subtle bg-surface-card"
        >
          {/* subtle grid */}
          {[20, 40, 60, 80].map((v) => (
            <g key={v} opacity="0.25">
              <line
                x1={v}
                y1={0}
                x2={v}
                y2={92}
                stroke="var(--border-strong)"
                strokeWidth="0.3"
                strokeDasharray="1.5 1.5"
              />
              <line
                x1={0}
                y1={v}
                x2={100}
                y2={v}
                stroke="var(--border-strong)"
                strokeWidth="0.3"
                strokeDasharray="1.5 1.5"
              />
            </g>
          ))}

          {/* stylized campus roads */}
          <path
            d="M 18 76 Q 35 55 50 52 T 76 28 M 30 34 Q 44 45 50 52 T 76 72"
            fill="none"
            stroke="var(--border-strong)"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.55"
          />

          {/* perimeter ring */}
          <rect
            x="6"
            y="8"
            width="88"
            height="76"
            rx="8"
            fill="none"
            stroke={
              campus.operatingMode === "closed"
                ? "#15803d"
                : campus.operatingMode === "restricted"
                  ? "#b45309"
                  : "#2563eb"
            }
            strokeWidth="0.8"
            strokeDasharray={campus.operatingMode === "open" ? "0" : "2.5 2"}
            opacity="0.6"
          />

          {campus.zones.map((zone) => {
            const meta = ZONE_META[zone.type];
            const isSelected = zone.id === selectedZoneId || zone.id === hoveredId;
            return (
              <g
                key={zone.id}
                transform={`translate(${zone.coordinates.x}, ${zone.coordinates.y})`}
                className="cursor-pointer"
                onClick={() => onSelectZone?.(zone.id)}
                onMouseEnter={() => setHoveredId(zone.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                <circle
                  r={isSelected ? 7.5 : 5.5}
                  fill={meta.color}
                  opacity={isSelected ? 0.2 : 0.12}
                />
                <circle
                  r={isSelected ? 3.8 : 3}
                  fill={meta.color}
                  stroke="#ffffff"
                  strokeWidth="0.9"
                />
                <text
                  y={-5.8}
                  textAnchor="middle"
                  fontSize="3.2"
                  fontWeight="700"
                  fill="var(--text-primary)"
                >
                  {zone.name.length > 18 ? `${zone.name.slice(0, 17)}…` : zone.name}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="mt-2.5 flex flex-wrap gap-3 text-[11px] text-ink-muted">
          {Object.entries(ZONE_META).map(([key, meta]) => (
            <span key={key} className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full" style={{ backgroundColor: meta.color }} />
              {meta.label}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2.5 lg:col-span-2">
        {campus.zones.map((zone) => {
          const isSelected = zone.id === selectedZoneId;
          const meta = ZONE_META[zone.type];
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => onSelectZone?.(zone.id)}
              onMouseEnter={() => setHoveredId(zone.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={cn(
                "flex items-start justify-between gap-3 rounded-xl border p-3 text-left transition-colors",
                isSelected
                  ? "border-brand-primary bg-brand-tint/60"
                  : "border-border-subtle bg-surface-card hover:border-border-strong"
              )}
            >
              <div className="flex items-start gap-2.5">
                <span
                  className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-white"
                  style={{ backgroundColor: meta.color }}
                >
                  {renderIcon(zone.type)}
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink-primary">{zone.name}</p>
                  <p className="text-xs text-ink-muted">{zone.description}</p>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-surface-subtle px-2 py-0.5 font-mono text-[10px] font-semibold text-ink-secondary">
                {zone.activePickups ?? 0} live
              </span>
            </button>
          );
        })}
        {activeZone && activeZone.type === "gate" && campus.operatingMode === "closed" ? (
          <p className="rounded-xl border border-status-warning-border bg-status-warning-bg p-3 text-xs text-status-warning">
            Closed Campus mode active: external gate drops are suspended in the policy simulator.
          </p>
        ) : null}
      </div>
    </div>
  );
}
