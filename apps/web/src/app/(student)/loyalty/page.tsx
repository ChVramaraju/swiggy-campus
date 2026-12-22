"use client";

import Link from "next/link";
import { Award, CheckCircle2, Flame, Gift, Sparkles, Tag, Trophy } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { formatINR } from "@/lib/utils/format";
import { useCampusStore } from "@/stores/campus-store";

const ACHIEVEMENTS = [
  { title: "Queue Ninja", desc: "Picked up 3 express QR orders during peak lunch", unlocked: true },
  { title: "Squad Splitter", desc: "Completed a shared campus group order", unlocked: true },
  { title: "Campus Pulse Voice", desc: "Voted on upcoming canteen specials", unlocked: true },
  { title: "Zero-Waste Explorer", desc: "Redeem 2 meal entitlement tokens", unlocked: false },
];

export default function LoyaltyPage() {
  const studentProfile = useCampusStore((s) => s.studentProfile);
  const walletBalance = useCampusStore((s) => s.walletBalance);
  const coupons = useCampusStore((s) => s.coupons);
  const redeemCouponWithPoints = useCampusStore((s) => s.redeemCouponWithPoints);
  const applyCoupon = useCampusStore((s) => s.applyCoupon);
  const toggleCampusPass = useCampusStore((s) => s.toggleCampusPass);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Badge variant="warning">SIMULATED LOYALTY &amp; REWARDS</Badge>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink-primary sm:text-4xl">
            Rewards, Streaks &amp; Campus Pass
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Redeem demo points for vouchers and inspect your simulated Campus Pass benefits.
          </p>
        </div>
        <Button variant="secondary" asChild>
          <Link href="/wallet">Manage Demo Wallet ({formatINR(walletBalance)})</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Loyalty Points"
          value={`${studentProfile.loyaltyPoints} pts`}
          hint="Earned on simulated campus orders"
          icon={<Award className="size-5" />}
        />
        <StatCard
          label="Order Streak"
          value={`${studentProfile.streakDays} days`}
          hint="Keep ordering on campus to boost multiplier"
          icon={<Flame className="size-5" />}
          trend="Active"
        />
        <StatCard
          label="Referral Bonus"
          value="₹100 Demo"
          hint="Share code AARAV-IITH-DEMO"
          icon={<Gift className="size-5" />}
        />
      </div>

      {/* Campus Pass Preview */}
      <Card className="flex flex-col justify-between gap-4 border-brand-primary/30 bg-brand-tint/45 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles aria-hidden="true" className="size-5 text-brand-primary" />
            <h2 className="font-display text-xl font-bold text-ink-primary">
              Campus Pass Preview (DEMO)
            </h2>
            <Badge variant={studentProfile.campusPassActive ? "success" : "neutral"}>
              {studentProfile.campusPassActive ? "Active" : "Inactive"}
            </Badge>
          </div>
          <p className="text-sm text-ink-secondary">
            Zero zone-runner fees on orders above ₹129 and priority Food Pulse voting weight.
          </p>
        </div>
        <Button variant="secondary" onClick={toggleCampusPass}>
          {studentProfile.campusPassActive ? "Pause Demo Pass" : "Activate Demo Pass"}
        </Button>
      </Card>

      {/* Offers & Coupons */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex items-center gap-2 text-brand-primary">
              <Tag aria-hidden="true" className="size-5" />
              <CardTitle>Campus Offers &amp; Redemptions</CardTitle>
            </div>
            <CardDescription>
              Apply directly to your active cart or redeem with points.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {coupons.map((cpn) => (
              <div
                key={cpn.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-border-subtle p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-brand-primary">
                      {cpn.code}
                    </span>
                    <Badge variant="neutral">{cpn.tag}</Badge>
                  </div>
                  <p className="mt-1 font-semibold text-ink-primary">{cpn.title}</p>
                  <p className="text-xs text-ink-muted">{cpn.description}</p>
                </div>

                {cpn.pointsCost && !cpn.redeemed ? (
                  <Button
                    size="sm"
                    onClick={() => {
                      const ok = redeemCouponWithPoints(cpn.id);
                      if (ok) {
                        toast.success(`Redeemed ${cpn.code} for ${cpn.pointsCost} pts!`);
                      } else {
                        toast.error("Not enough demo loyalty points");
                      }
                    }}
                  >
                    Redeem ({cpn.pointsCost} pts)
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      const ok = applyCoupon(cpn.code);
                      if (ok) {
                        toast.success(`${cpn.code} applied to cart`);
                      } else {
                        toast.info(
                          `Add at least ${formatINR(cpn.minOrder)} to cart to apply ${cpn.code}`
                        );
                      }
                    }}
                  >
                    Apply to Cart
                  </Button>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex items-center gap-2 text-brand-primary">
              <Trophy aria-hidden="true" className="size-5" />
              <CardTitle>Achievement Badges</CardTitle>
            </div>
            <CardDescription>Milestone recognition across campus experiences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {ACHIEVEMENTS.map((ach) => (
              <div
                key={ach.title}
                className={`flex items-start gap-3 rounded-xl border p-3.5 ${
                  ach.unlocked
                    ? "border-status-success-border bg-status-success-bg/40"
                    : "border-border-subtle opacity-65"
                }`}
              >
                <CheckCircle2
                  aria-hidden="true"
                  className={`mt-0.5 size-4 shrink-0 ${
                    ach.unlocked ? "text-status-success" : "text-ink-muted"
                  }`}
                />
                <div>
                  <p className="text-sm font-semibold text-ink-primary">{ach.title}</p>
                  <p className="text-xs text-ink-muted">{ach.desc}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
