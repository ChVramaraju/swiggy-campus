"use client";

import Image from "next/image";
import { Clock, Minus, Plus, Star } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DietaryDot } from "@/components/ui/dietary-dot";
import { formatINR } from "@/lib/utils/format";
import { useCampusStore } from "@/stores/campus-store";
import type { MenuItem, Vendor } from "@/types/campus";

interface DishCardProps {
  item: MenuItem;
  vendor?: Vendor;
  compact?: boolean;
}

export function DishCard({ item, vendor, compact = false }: DishCardProps) {
  const cartItem = useCampusStore((s) => s.cart.find((c) => c.menuItemId === item.id));
  const addToCart = useCampusStore((s) => s.addToCart);
  const updateCartQty = useCampusStore((s) => s.updateCartQty);

  const isOut = !item.available || item.stock <= 0;
  const isLow = !isOut && item.stock <= item.lowStockThreshold;
  const discountPct =
    item.originalPrice && item.originalPrice > item.price
      ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
      : 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface-card shadow-xs transition-shadow hover:shadow-md">
      <div
        className={
          compact ? "relative aspect-16/10 overflow-hidden" : "relative aspect-4/3 overflow-hidden"
        }
      >
        <Image
          src={item.image}
          alt={item.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
        />
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {discountPct > 0 ? (
            <span className="rounded-full bg-brand-primary px-2.5 py-0.5 text-[11px] font-bold text-brand-primary-foreground shadow-sm">
              {discountPct}% OFF
            </span>
          ) : null}
          {isOut ? (
            <Badge variant="error" className="bg-status-error-bg/95 backdrop-blur-xs">
              Out of stock
            </Badge>
          ) : isLow ? (
            <Badge variant="warning" className="bg-status-warning-bg/95 backdrop-blur-xs">
              Only {item.stock} left
            </Badge>
          ) : null}
        </div>
        <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-surface-card/95 px-2 py-0.5 text-xs font-semibold text-ink-primary shadow-sm backdrop-blur-xs">
          <Star aria-hidden="true" className="size-3.5 fill-amber-400 text-amber-500" />
          {item.rating.toFixed(1)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <DietaryDot dietary={item.dietary} />
              {vendor ? (
                <span className="truncate text-xs font-medium text-ink-muted">{vendor.name}</span>
              ) : null}
            </div>
            <h3 className="mt-1 line-clamp-1 font-display text-base font-semibold text-ink-primary">
              {item.name}
            </h3>
          </div>
        </div>

        {!compact ? (
          <p className="mt-1 line-clamp-2 text-xs text-ink-muted">{item.description}</p>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-base font-bold text-ink-primary">
                {formatINR(item.price)}
              </span>
              {item.originalPrice && item.originalPrice > item.price ? (
                <span className="text-xs text-ink-muted line-through">
                  {formatINR(item.originalPrice)}
                </span>
              ) : null}
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
              <Clock aria-hidden="true" className="size-3" />
              {item.prepMins} min
            </span>
          </div>

          {cartItem ? (
            <div className="inline-flex items-center gap-1 rounded-xl border border-brand-primary/30 bg-brand-tint p-0.5">
              <button
                type="button"
                aria-label={`Decrease quantity of ${item.name}`}
                onClick={() => updateCartQty(item.id, cartItem.quantity - 1)}
                className="inline-flex size-8 items-center justify-center rounded-lg text-brand-primary hover:bg-brand-primary/10"
              >
                <Minus aria-hidden="true" className="size-4" />
              </button>
              <span className="min-w-6 text-center text-sm font-bold text-brand-primary">
                {cartItem.quantity}
              </span>
              <button
                type="button"
                aria-label={`Increase quantity of ${item.name}`}
                disabled={cartItem.quantity >= item.stock}
                onClick={() => updateCartQty(item.id, cartItem.quantity + 1)}
                className="inline-flex size-8 items-center justify-center rounded-lg text-brand-primary hover:bg-brand-primary/10 disabled:opacity-40"
              >
                <Plus aria-hidden="true" className="size-4" />
              </button>
            </div>
          ) : (
            <Button
              size="sm"
              disabled={isOut}
              onClick={() => {
                addToCart(item, 1);
                toast.success(`Added ${item.name} to cart`, {
                  description: `${formatINR(item.price)} · DEMO cart updated`,
                });
              }}
            >
              {isOut ? "Unavailable" : "Add"}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
