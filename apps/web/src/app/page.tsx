"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Cpu,
  GraduationCap,
  LayoutDashboard,
  QrCode,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
  Vote,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DEMO_SCENARIOS } from "@/lib/demo/seed";
import { useCampusStore } from "@/stores/campus-store";

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "Campus Mode Governance",
    text: "Closed, Restricted, and Open campus policies dynamically govern which vendors and drop zones are eligible.",
  },
  {
    icon: Bot,
    title: "AI Campus Food Assistant",
    text: "Grounded conversational discovery for budget caps, time-before-class constraints, and shortest canteen queues.",
  },
  {
    icon: Users,
    title: "Food Partner Matching",
    text: "Mutual opt-in peer matching with compatibility reasoning, block/report safety controls, and hidden phone numbers.",
  },
  {
    icon: QrCode,
    title: "Smart Group Orders & QR",
    text: "Shared carts, transparent per-person cost splits, kitchen queue intelligence, and single-use DEMO QR pickup passes.",
  },
  {
    icon: Vote,
    title: "Campus Food Pulse & Mess Pilot",
    text: "Student demand voting for new dishes plus policy-gated hostel meal entitlement exchange simulation.",
  },
  {
    icon: Cpu,
    title: "Transparent MCP Architecture",
    text: "Interactive tool-call simulator showing clean adapter boundaries without claiming unverified external credentials.",
  },
] as const;

export default function LandingPage() {
  const router = useRouter();
  const setRole = useCampusStore((s) => s.setRole);
  const startDemoScenario = useCampusStore((s) => s.startDemoScenario);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-16 px-4 py-10 sm:px-6 sm:py-14">
      {/* Hero Section */}
      <section className="grid items-center gap-10 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col gap-6 lg:col-span-6"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">
              <Sparkles aria-hidden="true" className="size-3.5" />
              HACKATHON PROTOTYPE · DEMO ECOSYSTEM
            </Badge>
            <Badge variant="success">
              <CheckCircle2 aria-hidden="true" className="size-3.5" />
              Student · Vendor · College Admin
            </Badge>
          </div>

          <h1 className="font-display text-4xl leading-[1.08] font-extrabold tracking-tight text-ink-primary sm:text-5xl lg:text-6xl">
            Campus food, <span className="text-brand-primary">intelligently connected.</span>
          </h1>

          <p className="max-w-prose text-base text-ink-secondary sm:text-lg">
            Swiggy Campus unites students, approved campus canteens, gate-coordinated external
            restaurants, and college administrators inside one policy-aware commerce and queue
            intelligence platform.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg" asChild>
              <Link href="/campus">
                Verify Campus &amp; Enter
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </Button>
            <Button size="lg" variant="secondary" asChild>
              <Link href="/demo">Launch Guided Video Demo</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/integrations">MCP Console</Link>
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-4 border-t border-border-subtle pt-5 text-xs">
            <div>
              <p className="font-display text-lg font-bold text-ink-primary">5 Campuses</p>
              <p className="text-ink-muted">Demo policy profiles</p>
            </div>
            <div>
              <p className="font-display text-lg font-bold text-ink-primary">3 Portals</p>
              <p className="text-ink-muted">Unified live state</p>
            </div>
            <div>
              <p className="font-display text-lg font-bold text-ink-primary">10 Tools</p>
              <p className="text-ink-muted">Simulated MCP trace</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="lg:col-span-6"
        >
          <div className="relative overflow-hidden rounded-3xl border border-border-subtle bg-surface-card p-3 shadow-lg">
            <div className="grid grid-cols-12 gap-3">
              <div className="relative col-span-8 aspect-4/3 overflow-hidden rounded-2xl">
                <Image
                  src="/images/dish-chicken-biryani.jpg"
                  alt="Hyderabadi chicken biryani served with saffron rice and raita"
                  fill
                  priority
                  sizes="(max-width: 1024px) 66vw, 35vw"
                  className="object-cover"
                />
                <div className="absolute inset-x-3 bottom-3 rounded-xl bg-surface-card/92 p-3 shadow-sm backdrop-blur-xs">
                  <p className="text-[11px] font-semibold text-brand-primary uppercase">
                    DEMO · Queue Intelligence
                  </p>
                  <p className="font-display text-sm font-bold text-ink-primary">
                    Deccan Handi Canteen · 14 min prep
                  </p>
                </div>
              </div>
              <div className="col-span-4 flex flex-col gap-3">
                <div className="relative flex-1 overflow-hidden rounded-2xl">
                  <Image
                    src="/images/dish-masala-dosa.jpg"
                    alt="Crispy masala dosa with sambar and chutneys"
                    fill
                    sizes="(max-width: 1024px) 33vw, 18vw"
                    className="object-cover"
                  />
                </div>
                <div className="relative flex-1 overflow-hidden rounded-2xl">
                  <Image
                    src="/images/dish-pizza-sharing.jpg"
                    alt="Woodfire sharing pizza for hostel group orders"
                    fill
                    sizes="(max-width: 1024px) 33vw, 18vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Stakeholder Portals Preview */}
      <section aria-labelledby="portals-heading" className="space-y-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2
              id="portals-heading"
              className="font-display text-2xl font-bold text-ink-primary sm:text-3xl"
            >
              One Connected Ecosystem, Three Stakeholder Portals
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Every action in Student Checkout reflects live in Vendor Kitchen Orders and College
              Admin Analytics.
            </p>
          </div>
          <Link href="/student" className="text-sm font-semibold text-brand-primary">
            Jump straight to Student Home →
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <Card className="flex flex-col justify-between transition-shadow hover:shadow-md">
            <div>
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand-tint text-brand-primary">
                <GraduationCap aria-hidden="true" className="size-5" />
              </span>
              <h3 className="mt-4 font-display text-xl font-bold text-ink-primary">
                Student Portal
              </h3>
              <p className="mt-1.5 text-sm text-ink-muted">
                AI food assistant, budget discovery, consent-based partner matching, group splits,
                checkout, and DEMO QR tracking.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button
                size="sm"
                onClick={() => {
                  setRole("student");
                  router.push("/student");
                }}
              >
                Open Student View
              </Button>
              <Button size="sm" variant="ghost" asChild>
                <Link href="/assistant">AI Assistant</Link>
              </Button>
            </div>
          </Card>

          <Card className="flex flex-col justify-between transition-shadow hover:shadow-md">
            <div>
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand-tint text-brand-primary">
                <Store aria-hidden="true" className="size-5" />
              </span>
              <h3 className="mt-4 font-display text-xl font-bold text-ink-primary">
                Vendor Console
              </h3>
              <p className="mt-1.5 text-sm text-ink-muted">
                Manage incoming order states, kitchen capacity, menu availability, low-stock alerts,
                offers, and hourly demand charts.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button
                size="sm"
                onClick={() => {
                  setRole("vendor");
                  router.push("/vendor");
                }}
              >
                Open Vendor Portal
              </Button>
              <Button size="sm" variant="ghost" asChild>
                <Link href="/vendor/orders">Kitchen Queue</Link>
              </Button>
            </div>
          </Card>

          <Card className="flex flex-col justify-between transition-shadow hover:shadow-md">
            <div>
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand-tint text-brand-primary">
                <LayoutDashboard aria-hidden="true" className="size-5" />
              </span>
              <h3 className="mt-4 font-display text-xl font-bold text-ink-primary">
                College Admin Portal
              </h3>
              <p className="mt-1.5 text-sm text-ink-muted">
                Configure Closed / Restricted / Open campus modes, approve pending vendors, audit
                safety reports, and export CSV reports.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button
                size="sm"
                onClick={() => {
                  setRole("admin");
                  router.push("/admin");
                }}
              >
                Open Admin Console
              </Button>
              <Button size="sm" variant="ghost" asChild>
                <Link href="/admin/campus">Campus Modes</Link>
              </Button>
            </div>
          </Card>
        </div>
      </section>

      {/* Feature Highlights */}
      <section aria-labelledby="pillars-heading" className="space-y-6">
        <div>
          <h2
            id="pillars-heading"
            className="font-display text-2xl font-bold text-ink-primary sm:text-3xl"
          >
            Purpose-Built for Real Campus Constraints
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Designed to complement campus canteens while solving queue surges, budgets, and gate
            access rules.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Card key={pillar.title} className="p-5">
                <div className="flex items-start gap-3.5">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-brand-primary">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-base font-bold text-ink-primary">
                      {pillar.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">{pillar.text}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Quick Guided Scenarios */}
      <section
        aria-labelledby="scenarios-heading"
        className="rounded-3xl border border-border-subtle bg-surface-subtle/70 p-6 sm:p-8"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="accent">VIDEO RECORDING READY</Badge>
            <h2
              id="scenarios-heading"
              className="mt-2 font-display text-2xl font-bold text-ink-primary"
            >
              Start Any Guided Walkthrough Scenario
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Each scenario launches a floating step controller across Student, Vendor, and Admin
              views.
            </p>
          </div>
          <Button variant="outline" asChild>
            <Link href="/demo">View All Demo Controls</Link>
          </Button>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {DEMO_SCENARIOS.map((sc) => (
            <Card key={sc.id} className="flex flex-col justify-between p-5">
              <div>
                <span className="font-mono text-[11px] font-bold text-brand-primary">
                  {sc.code}
                </span>
                <h3 className="mt-1 font-display text-base font-bold text-ink-primary">
                  {sc.title}
                </h3>
                <p className="mt-1 text-xs text-ink-muted">{sc.subtitle}</p>
              </div>
              <Button
                size="sm"
                variant="secondary"
                className="mt-4 w-full"
                onClick={() => {
                  startDemoScenario(sc.id);
                  router.push(sc.steps[0]!.route);
                }}
              >
                Start ({sc.duration})
              </Button>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
