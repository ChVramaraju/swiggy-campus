"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  ShieldCheck,
  Smartphone,
  Trash2,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";

import { StatusPanel } from "@/components/feedback/status-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DietaryDot } from "@/components/ui/dietary-dot";
import { Input, Select } from "@/components/ui/input";
import {
  calculateCheckoutQuote,
  getAllowedFulfilmentOptions,
  isVendorEligible,
} from "@/lib/services/policy-engine";
import { formatINR } from "@/lib/utils/format";
import { useCampusStore } from "@/stores/campus-store";
import type { FulfilmentType, Order, PaymentMethod } from "@/types/campus";

export default function CheckoutPage() {
  const campuses = useCampusStore((s) => s.campuses);
  const selectedCampusId = useCampusStore((s) => s.selectedCampusId);
  const selectedZoneId = useCampusStore((s) => s.selectedZoneId);
  const vendors = useCampusStore((s) => s.vendors);
  const cart = useCampusStore((s) => s.cart);
  const coupons = useCampusStore((s) => s.coupons);
  const appliedCouponCode = useCampusStore((s) => s.appliedCouponCode);
  const walletBalance = useCampusStore((s) => s.walletBalance);

  const updateCartQty = useCampusStore((s) => s.updateCartQty);
  const removeFromCart = useCampusStore((s) => s.removeFromCart);
  const applyCoupon = useCampusStore((s) => s.applyCoupon);
  const placeDemoOrder = useCampusStore((s) => s.placeDemoOrder);

  const campus = campuses.find((c) => c.id === selectedCampusId) ?? campuses[0]!;
  const cartVendors = useMemo(() => {
    const ids = Array.from(new Set(cart.map((item) => item.vendorId)));
    return ids
      .map((id) => vendors.find((v) => v.id === id))
      .filter((v): v is NonNullable<typeof v> => Boolean(v));
  }, [cart, vendors]);
  const externalCartVendor = cartVendors.find((v) => v.type === "approved_external");
  const primaryVendor = externalCartVendor ?? cartVendors[0];
  const ineligibleVendors = useMemo(
    () => cartVendors.filter((v) => !isVendorEligible(v, campus)),
    [cartVendors, campus]
  );
  const allowedFulfilment = useMemo(
    () => getAllowedFulfilmentOptions(campus, primaryVendor),
    [campus, primaryVendor]
  );

  const [fulfilmentType, setFulfilmentType] = useState<FulfilmentType>("pickup");
  const [zoneId, setZoneId] = useState(selectedZoneId || (campus.zones[0]?.id ?? ""));
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [couponInput, setCouponInput] = useState(appliedCouponCode ?? "CAMPUS20");
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const vendorEligible = ineligibleVendors.length === 0;
  const effectiveFulfilmentType: FulfilmentType = allowedFulfilment.some(
    (opt) => opt.type === fulfilmentType
  )
    ? fulfilmentType
    : (allowedFulfilment[0]?.type ?? "pickup");
  const effectiveZoneId = campus.zones.some((z) => z.id === zoneId)
    ? zoneId
    : (campus.zones[0]?.id ?? "");

  const activeCoupon = coupons.find((c) => c.code === appliedCouponCode);
  const quote = useMemo(
    () =>
      calculateCheckoutQuote(
        cart,
        effectiveFulfilmentType,
        primaryVendor?.type,
        campus.operatingMode,
        activeCoupon
      ),
    [cart, effectiveFulfilmentType, primaryVendor?.type, campus.operatingMode, activeCoupon]
  );

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Card className="p-8 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-status-success-bg text-status-success">
            <CheckCircle2 aria-hidden="true" className="size-8" />
          </div>
          <Badge variant="warning" className="mt-4">
            SIMULATED PAYMENT CONFIRMED · NO REAL CHARGE
          </Badge>
          <h1 className="mt-3 font-display text-3xl font-bold text-ink-primary">
            Order {confirmedOrder.id} Confirmed!
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Routed to <strong>{confirmedOrder.vendorName}</strong> for {confirmedOrder.zoneName}.
            Estimated ready time: ~{confirmedOrder.estimatedReadyMins} minutes.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button size="lg" asChild>
              <Link href="/tracking">Track Order &amp; View DEMO QR</Link>
            </Button>
            <Button size="lg" variant="secondary" asChild>
              <Link href="/vendor/orders">Inspect in Vendor Portal</Link>
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <StatusPanel
          tone="empty"
          title="Your campus cart is empty"
          description="Browse approved campus canteens and dishes in Discovery or ask the AI Food Assistant to build a meal."
        />
        <div className="mt-6 flex justify-center gap-3">
          <Button asChild>
            <Link href="/discover">Explore Food Discovery</Link>
          </Button>
          <Button variant="secondary" asChild>
            <Link href="/assistant">Ask AI Assistant</Link>
          </Button>
        </div>
      </div>
    );
  }

  const insufficientWallet = paymentMethod === "wallet" && walletBalance < quote.total;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6">
      <div>
        <Badge variant="warning">SIMULATED CHECKOUT · NO REAL PAYMENT CREDENTIALS</Badge>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink-primary sm:text-4xl">
          Smart Campus Checkout
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Review server-style quote breakdown, campus fulfilment options, and confirm explicitly.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Cart Items, Fulfilment & Payment */}
        <div className="space-y-6 lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle>Cart Items ({cart.reduce((s, i) => s + i.quantity, 0)})</CardTitle>
              <CardDescription>
                Primary kitchen: <strong>{primaryVendor?.name ?? "Campus Canteen"}</strong>
              </CardDescription>
            </CardHeader>
            <CardContent className="divide-y divide-border-subtle">
              {cart.map((item) => (
                <div
                  key={item.menuItemId}
                  className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-xl">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <DietaryDot dietary={item.dietary} />
                        <p className="font-semibold text-ink-primary">{item.name}</p>
                      </div>
                      <p className="text-xs text-ink-muted">
                        {formatINR(item.price)} · ~{item.prepMins} min prep
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="inline-flex items-center gap-1 rounded-xl border border-border-subtle bg-surface-subtle p-0.5">
                      <button
                        type="button"
                        aria-label={`Decrease ${item.name}`}
                        onClick={() => updateCartQty(item.menuItemId, item.quantity - 1)}
                        className="inline-flex size-7 items-center justify-center rounded-lg hover:bg-surface-card"
                      >
                        <Minus aria-hidden="true" className="size-3.5" />
                      </button>
                      <span className="min-w-5 text-center text-xs font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase ${item.name}`}
                        onClick={() => updateCartQty(item.menuItemId, item.quantity + 1)}
                        className="inline-flex size-7 items-center justify-center rounded-lg hover:bg-surface-card"
                      >
                        <Plus aria-hidden="true" className="size-3.5" />
                      </button>
                    </div>

                    <span className="min-w-14 text-right font-mono text-sm font-semibold">
                      {formatINR(item.price * item.quantity)}
                    </span>

                    <button
                      type="button"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => removeFromCart(item.menuItemId)}
                      className="p-1.5 text-ink-muted hover:text-status-error"
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                    </button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Campus Fulfilment &amp; Pickup Zone</CardTitle>
              <CardDescription>
                Options reflect {campus.shortName}&apos;s {campus.operatingMode.toUpperCase()} mode.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                {allowedFulfilment.map((opt) => (
                  <button
                    key={opt.type}
                    type="button"
                    onClick={() => setFulfilmentType(opt.type)}
                    className={`rounded-xl border p-3.5 text-left transition-colors ${
                      effectiveFulfilmentType === opt.type
                        ? "border-brand-primary bg-brand-tint/50"
                        : "border-border-subtle hover:border-border-strong"
                    }`}
                  >
                    <div className="flex items-center justify-between text-sm font-semibold text-ink-primary">
                      <span>{opt.label}</span>
                      <span className="font-mono text-brand-primary">
                        {opt.fee === 0 ? "FREE" : formatINR(opt.fee)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">{opt.description}</p>
                  </button>
                ))}
              </div>

              <div>
                <label
                  htmlFor="checkout-zone"
                  className="mb-1 block text-xs font-semibold text-ink-secondary"
                >
                  Pickup / Drop Zone at {campus.shortName}
                </label>
                <Select
                  id="checkout-zone"
                  value={effectiveZoneId}
                  onChange={(e) => setZoneId(e.target.value)}
                >
                  {campus.zones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name} — {z.description}
                    </option>
                  ))}
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Simulated Payment Method</CardTitle>
              <CardDescription>
                Demo only — never enter real UPI PINs, card numbers, or bank credentials.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  {
                    id: "upi",
                    label: "Demo UPI Instant",
                    sub: "Simulated campus VPA flow",
                    icon: Smartphone,
                  },
                  {
                    id: "wallet",
                    label: `Demo Wallet (${formatINR(walletBalance)})`,
                    sub: "Simulated campus credits",
                    icon: Wallet,
                  },
                  {
                    id: "card",
                    label: "Demo Card Token",
                    sub: "Mock tokenized approval",
                    icon: CreditCard,
                  },
                  {
                    id: "cash",
                    label: "Pay at Pickup Counter",
                    sub: "Simulated cash-at-counter",
                    icon: ShieldCheck,
                  },
                ] as const
              ).map((pm) => {
                const Icon = pm.icon;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                      paymentMethod === pm.id
                        ? "border-brand-primary bg-brand-tint/50"
                        : "border-border-subtle hover:border-border-strong"
                    }`}
                  >
                    <Icon aria-hidden="true" className="mt-0.5 size-4 text-brand-primary" />
                    <div>
                      <p className="text-sm font-semibold text-ink-primary">{pm.label}</p>
                      <p className="text-xs text-ink-muted">{pm.sub}</p>
                    </div>
                  </button>
                );
              })}
            </CardContent>
          </Card>
        </div>

        {/* Right: Quote & Explicit Confirmation */}
        <Card className="h-fit lg:col-span-5">
          <CardHeader>
            <CardTitle>Server-Style Price Quote</CardTitle>
            <CardDescription>Transparent itemized breakdown before confirmation</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                aria-label="Coupon code"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Try CAMPUS20 or SQUAD15"
              />
              <Button
                variant="secondary"
                onClick={() => {
                  const ok = applyCoupon(couponInput);
                  if (ok) {
                    toast.success(`Applied coupon ${couponInput.toUpperCase()}`);
                  } else {
                    toast.error("Coupon invalid or order subtotal below minimum threshold");
                  }
                }}
              >
                Apply
              </Button>
            </div>

            <div className="space-y-2 border-t border-border-subtle pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-muted">Items Subtotal</span>
                <span className="font-mono">{formatINR(quote.subtotal)}</span>
              </div>
              {quote.discount > 0 ? (
                <div className="flex justify-between text-status-success">
                  <span>Discount ({quote.couponApplied})</span>
                  <span className="font-mono">-{formatINR(quote.discount)}</span>
                </div>
              ) : null}
              <div className="flex justify-between">
                <span className="text-ink-muted">Platform Fee</span>
                <span className="font-mono">{formatINR(quote.platformFee)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Delivery / Zone Fee</span>
                <span className="font-mono">
                  {quote.deliveryFee === 0 ? "FREE" : formatINR(quote.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Taxes (5% GST demo)</span>
                <span className="font-mono">{formatINR(quote.tax)}</span>
              </div>
              <div className="flex justify-between border-t border-border-subtle pt-3 font-display text-xl font-bold text-ink-primary">
                <span>Final Amount</span>
                <span>{formatINR(quote.total)}</span>
              </div>
            </div>

            {!vendorEligible ? (
              <p className="rounded-xl border border-status-warning-border bg-status-warning-bg p-3 text-xs text-status-warning">
                <strong>Policy Blocked:</strong> {ineligibleVendors.map((v) => v.name).join(", ")}{" "}
                is unavailable under {campus.shortName}&apos;s{" "}
                <strong>{campus.operatingMode.toUpperCase()}</strong> mode. Remove those items or
                switch campus mode in Admin before placing this order.
              </p>
            ) : null}

            {insufficientWallet ? (
              <p className="rounded-xl border border-status-error-border bg-status-error-bg p-3 text-xs text-status-error">
                Demo wallet balance ({formatINR(walletBalance)}) is lower than{" "}
                {formatINR(quote.total)}. Top up in Wallet or pick UPI/Card.
              </p>
            ) : null}

            <Button
              size="lg"
              className="w-full"
              disabled={insufficientWallet || !vendorEligible}
              onClick={() => {
                const created = placeDemoOrder({
                  fulfilmentType: effectiveFulfilmentType,
                  paymentMethod,
                  zoneId: effectiveZoneId,
                });
                if (created) {
                  setConfirmedOrder(created);
                  toast.success(`Order ${created.id} placed (DEMO)`);
                }
              }}
            >
              Confirm &amp; Place Demo Order ({formatINR(quote.total)})
            </Button>

            <p className="text-[11px] text-ink-muted">
              Explicit confirmation required: clicking this button creates a simulated order in
              shared demo state without charging real money.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
