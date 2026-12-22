import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, ShieldCheck, Star, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { Campus, Vendor } from "@/types/campus";

interface VendorCardProps {
  vendor: Vendor;
  campus: Campus;
}

export function VendorCard({ vendor, campus }: VendorCardProps) {
  const queueVariant =
    vendor.queueLevel === "low"
      ? "success"
      : vendor.queueLevel === "moderate"
        ? "warning"
        : "error";

  const typeLabel =
    vendor.type === "internal_canteen"
      ? "Internal Canteen"
      : vendor.type === "campus_kiosk"
        ? "Campus Kiosk"
        : campus.operatingMode === "restricted"
          ? "External · Gate Drop"
          : "External Partner";

  return (
    <Link
      href={`/restaurant/${vendor.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface-card no-underline shadow-xs transition-all hover:border-border-strong hover:shadow-md"
    >
      <div className="relative aspect-16/10 overflow-hidden">
        <Image
          src={vendor.coverImage}
          alt={vendor.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
        />
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          <Badge
            variant={vendor.type === "approved_external" ? "accent" : "neutral"}
            className="bg-surface-card/95 backdrop-blur-xs"
          >
            <ShieldCheck aria-hidden="true" className="size-3" />
            {typeLabel}
          </Badge>
        </div>
        <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-surface-card/95 px-2.5 py-0.5 text-xs font-semibold text-ink-primary shadow-sm">
          <Star aria-hidden="true" className="size-3.5 fill-amber-400 text-amber-500" />
          {vendor.rating.toFixed(1)}
          <span className="text-ink-muted">({vendor.ratingCount})</span>
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-semibold text-ink-primary group-hover:text-brand-primary">
              {vendor.name}
            </h3>
            <p className="mt-0.5 text-xs text-ink-muted">{vendor.tagline}</p>
          </div>
          <span className="font-mono text-xs font-semibold text-ink-secondary">
            {vendor.priceRange}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 text-ink-secondary">
            <Clock aria-hidden="true" className="size-3.5 text-brand-primary" />~
            {vendor.avgPrepMins} min
          </span>
          <Badge variant={queueVariant} className="px-2 py-0.5 text-[11px]">
            <Users aria-hidden="true" className="size-3" />
            {vendor.queueCount} in queue
          </Badge>
        </div>

        <div className="mt-4 mt-auto flex items-center justify-between border-t border-border-subtle pt-3 text-xs font-semibold text-brand-primary">
          <span>View menu &amp; order</span>
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform motion-safe:group-hover:translate-x-0.5"
          />
        </div>
      </div>
    </Link>
  );
}
