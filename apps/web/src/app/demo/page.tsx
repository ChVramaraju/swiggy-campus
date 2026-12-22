"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Play, Presentation, RotateCcw, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DEMO_SCENARIOS } from "@/lib/demo/seed";
import { useCampusStore } from "@/stores/campus-store";

export default function DemoControlPage() {
  const router = useRouter();
  const startDemoScenario = useCampusStore((s) => s.startDemoScenario);
  const resetDemoData = useCampusStore((s) => s.resetDemoData);
  const presentationMode = useCampusStore((s) => s.presentationMode);
  const togglePresentationMode = useCampusStore((s) => s.togglePresentationMode);
  const setRole = useCampusStore((s) => s.setRole);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Badge variant="accent">
            <Sparkles aria-hidden="true" className="size-3.5" />
            VIDEO RECORDING &amp; WALKTHROUGH DIRECTOR
          </Badge>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink-primary sm:text-4xl">
            Swiggy Campus Guided Demo Mode
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-muted">
            Launch any end-to-end hackathon video scenario with step-by-step navigation, reset all
            simulated state cleanly, or hide extra developer badges for screen recording.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={togglePresentationMode}>
            <Presentation aria-hidden="true" className="size-4" />
            {presentationMode ? "Exit Presentation Mode" : "Enable Presentation Mode"}
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              resetDemoData();
              toast.success("All demo data reset to clean baseline");
            }}
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            Reset All Demo Data
          </Button>
        </div>
      </div>

      {/* 4 Guided Scenarios */}
      <div className="grid gap-6 md:grid-cols-2">
        {DEMO_SCENARIOS.map((scenario) => (
          <Card key={scenario.id} className="flex flex-col justify-between">
            <div>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Badge variant="accent">{scenario.code}</Badge>
                  <span className="font-mono text-xs text-ink-muted">{scenario.duration}</span>
                </div>
                <CardTitle className="mt-2 text-xl">{scenario.title}</CardTitle>
                <CardDescription>{scenario.subtitle}</CardDescription>
              </CardHeader>
              <CardContent>
                <ol className="space-y-2 text-xs">
                  {scenario.steps.map((step, i) => (
                    <li
                      key={step.title}
                      className="flex items-start justify-between gap-2 rounded-xl bg-surface-subtle/60 px-3 py-2"
                    >
                      <span>
                        <strong className="text-brand-primary">{i + 1}.</strong>{" "}
                        <span className="font-semibold text-ink-primary">{step.title}</span> —{" "}
                        <span className="text-ink-muted">{step.description}</span>
                      </span>
                      <code className="shrink-0 font-mono text-[11px] text-ink-muted">
                        {step.route}
                      </code>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </div>

            <div className="mt-5 flex gap-2 border-t border-border-subtle pt-4">
              <Button
                className="w-full"
                onClick={() => {
                  startDemoScenario(scenario.id);
                  router.push(scenario.steps[0]!.route);
                  toast.success(`Started ${scenario.code}: ${scenario.title}`);
                }}
              >
                <Play aria-hidden="true" className="size-4" />
                Start {scenario.code}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Quick Portal Directory */}
      <Card>
        <CardHeader>
          <CardTitle>Direct Portal Jump Directory</CardTitle>
          <CardDescription>
            Quick jump links for unscripted exploration during Q&amp;A
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" asChild onClick={() => setRole("student")}>
            <Link href="/student">Student Home</Link>
          </Button>
          <Button size="sm" variant="secondary" asChild onClick={() => setRole("student")}>
            <Link href="/assistant">AI Assistant</Link>
          </Button>
          <Button size="sm" variant="secondary" asChild onClick={() => setRole("student")}>
            <Link href="/discover">Discovery</Link>
          </Button>
          <Button size="sm" variant="secondary" asChild onClick={() => setRole("student")}>
            <Link href="/matching">Partner Matching</Link>
          </Button>
          <Button size="sm" variant="secondary" asChild onClick={() => setRole("student")}>
            <Link href="/group-order">Group Order</Link>
          </Button>
          <Button size="sm" variant="secondary" asChild onClick={() => setRole("student")}>
            <Link href="/checkout">Checkout</Link>
          </Button>
          <Button size="sm" variant="secondary" asChild onClick={() => setRole("student")}>
            <Link href="/tracking">Tracking &amp; QR</Link>
          </Button>
          <Button size="sm" variant="secondary" asChild onClick={() => setRole("vendor")}>
            <Link href="/vendor">Vendor Portal</Link>
          </Button>
          <Button size="sm" variant="secondary" asChild onClick={() => setRole("admin")}>
            <Link href="/admin">Admin Portal</Link>
          </Button>
          <Button size="sm" variant="secondary" asChild>
            <Link href="/integrations">MCP Console</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
