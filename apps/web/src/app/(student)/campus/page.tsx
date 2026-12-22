"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Plus,
  QrCode,
  Search,
  ShieldCheck,
  ThumbsUp,
  Ticket,
  Vote,
} from "lucide-react";
import { toast } from "sonner";

import { CampusZoneMap } from "@/components/charts/campus-zone-map";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DemoQr } from "@/components/ui/demo-qr";
import { Input, Select } from "@/components/ui/input";
import { CAMPUS_MODE_INFO } from "@/lib/services/policy-engine";
import { formatINR } from "@/lib/utils/format";
import { useCampusStore } from "@/stores/campus-store";
import type { DishCategory, MealEntitlementToken } from "@/types/campus";

export default function CampusPage() {
  const router = useRouter();
  const campuses = useCampusStore((s) => s.campuses);
  const selectedCampusId = useCampusStore((s) => s.selectedCampusId);
  const selectedZoneId = useCampusStore((s) => s.selectedZoneId);
  const studentProfile = useCampusStore((s) => s.studentProfile);
  const demoResetVersion = useCampusStore((s) => s.demoResetVersion);
  const selectCampus = useCampusStore((s) => s.selectCampus);
  const verifyCampusStudent = useCampusStore((s) => s.verifyCampusStudent);

  const polls = useCampusStore((s) => s.polls);
  const suggestions = useCampusStore((s) => s.suggestions);
  const votePoll = useCampusStore((s) => s.votePoll);
  const addDishSuggestion = useCampusStore((s) => s.addDishSuggestion);
  const upvoteSuggestion = useCampusStore((s) => s.upvoteSuggestion);

  const mealTokens = useCampusStore((s) => s.mealTokens);
  const mealAudit = useCampusStore((s) => s.mealAudit);
  const requestMealToken = useCampusStore((s) => s.requestMealToken);
  const approveMealTransfer = useCampusStore((s) => s.approveMealTransfer);
  const listNewMealToken = useCampusStore((s) => s.listNewMealToken);

  const [campusSearch, setCampusSearch] = useState("");
  const [nameOverride, setNameOverride] = useState<{ version: number; value: string } | null>(null);
  const [idOverride, setIdOverride] = useState<{ version: number; value: string } | null>(null);

  const [newDishName, setNewDishName] = useState("");
  const [newDishCategory, setNewDishCategory] = useState<DishCategory>("Snacks");
  const [newDishNote, setNewDishNote] = useState("");
  const [newTokenMeal, setNewTokenMeal] = useState<MealEntitlementToken["mealType"]>("Dinner");
  const [activeTokenQr, setActiveTokenQr] = useState<string | null>(null);

  const filteredCampuses = useMemo(() => {
    const q = campusSearch.trim().toLowerCase();
    if (!q) return campuses;
    return campuses.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.shortName.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
    );
  }, [campuses, campusSearch]);

  const activeCampus = campuses.find((c) => c.id === selectedCampusId) ?? campuses[0]!;
  const currentCampus = activeCampus;
  const activeZoneId = activeCampus.zones.some((z) => z.id === selectedZoneId)
    ? selectedZoneId
    : (activeCampus.zones[0]?.id ?? "");
  const studentName =
    nameOverride?.version === demoResetVersion ? nameOverride.value : studentProfile.name;
  const studentId =
    idOverride?.version === demoResetVersion ? idOverride.value : studentProfile.studentId;
  const modeMeta = CAMPUS_MODE_INFO[activeCampus.operatingMode];

  const handleSelectCampusCard = (campusId: string) => {
    const target = campuses.find((c) => c.id === campusId);
    if (target?.zones[0]) {
      selectCampus(campusId, target.zones[0].id);
    }
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId.trim()) {
      toast.error("Please enter a demo student ID");
      return;
    }
    verifyCampusStudent({
      campusId: activeCampus.id,
      zoneId: activeZoneId,
      studentName,
      studentId,
    });
    setNameOverride(null);
    setIdOverride(null);
    toast.success(`DEMO VERIFICATION complete for ${activeCampus.shortName}`);
    router.push("/student");
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-8 sm:px-6 sm:py-10">
      {/* Section 1: Campus Selection & Demo Verification */}
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="warning">DEMO VERIFICATION · NOT OFFICIAL COLLEGE AUTH</Badge>
            <h1 className="mt-2 font-display text-3xl font-bold text-ink-primary sm:text-4xl">
              Select &amp; Verify Your Campus
            </h1>
            <p className="mt-1 max-w-prose text-sm text-ink-muted">
              Choose a demonstration campus and hostel/academic zone. Your campus operating mode
              determines which internal canteens and external partners appear across the app.
            </p>
          </div>
          <Button variant="outline" asChild>
            <Link href="/admin/campus">Configure Modes in Admin →</Link>
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Campus Picker */}
          <div className="space-y-4 lg:col-span-7">
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-muted"
              />
              <Input
                aria-label="Search demonstration campuses"
                placeholder="Search IIT Hyderabad, UoH, CBIT, VNR VJIET, NIT Warangal..."
                value={campusSearch}
                onChange={(e) => setCampusSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {filteredCampuses.map((c) => {
                const selected = c.id === activeCampus.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelectCampusCard(c.id)}
                    className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                      selected
                        ? "border-brand-primary bg-brand-tint/50 shadow-sm"
                        : "border-border-subtle bg-surface-card hover:border-border-strong"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-base font-bold text-ink-primary">
                          {c.name}
                        </span>
                        <Badge
                          variant={
                            c.operatingMode === "open"
                              ? "success"
                              : c.operatingMode === "restricted"
                                ? "warning"
                                : "neutral"
                          }
                          className="px-2 py-0.5 text-[10px] uppercase"
                        >
                          {c.operatingMode}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-ink-muted">
                        {c.city}, {c.state} · {c.studentCountDemo.toLocaleString()} demo students
                      </p>
                    </div>
                    <p className="mt-3 text-xs text-ink-secondary">{c.deliveryRules}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Demo Verification Form */}
          <Card className="lg:col-span-5">
            <CardHeader>
              <div className="flex items-center gap-2 text-brand-primary">
                <ShieldCheck aria-hidden="true" className="size-5" />
                <CardTitle>Simulated Campus Verification</CardTitle>
              </div>
              <CardDescription>
                Active policy at <strong>{activeCampus.name}</strong>:{" "}
                <span className="font-semibold text-ink-primary">{modeMeta.label}</span> —{" "}
                {modeMeta.policyRule}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleVerifySubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="verify-name"
                    className="mb-1 block text-xs font-semibold text-ink-secondary"
                  >
                    Demo Student Name
                  </label>
                  <Input
                    id="verify-name"
                    value={studentName}
                    onChange={(e) =>
                      setNameOverride({ version: demoResetVersion, value: e.target.value })
                    }
                    placeholder="Aarav Menon"
                  />
                </div>

                <div>
                  <label
                    htmlFor="verify-id"
                    className="mb-1 block text-xs font-semibold text-ink-secondary"
                  >
                    Demo Roll / Student ID
                  </label>
                  <Input
                    id="verify-id"
                    value={studentId}
                    onChange={(e) =>
                      setIdOverride({ version: demoResetVersion, value: e.target.value })
                    }
                    placeholder="CS23B1042-DEMO"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="verify-zone"
                    className="mb-1 block text-xs font-semibold text-ink-secondary"
                  >
                    Hostel or Pickup Zone
                  </label>
                  <Select
                    id="verify-zone"
                    value={activeZoneId}
                    onChange={(e) => {
                      selectCampus(activeCampus.id, e.target.value);
                    }}
                  >
                    {activeCampus.zones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.name} ({z.type.replace("_", " ")})
                      </option>
                    ))}
                  </Select>
                </div>

                <Button type="submit" className="w-full" size="lg">
                  Verify &amp; Enter Student Home
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Button>

                <p className="text-[11px] text-ink-muted">
                  These are demonstration campuses, not verified institutional partnerships. No real
                  college SSO or student credentials are processed.
                </p>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Interactive Zone Diagram */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MapPin aria-hidden="true" className="size-5 text-brand-primary" />
                <CardTitle>Campus Pickup Points &amp; Zone Topology</CardTitle>
              </div>
              <Badge variant="neutral">{activeCampus.operatingHours}</Badge>
            </div>
            <CardDescription>
              Click any zone marker or card to switch your active pickup/delivery point.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CampusZoneMap
              campus={activeCampus}
              selectedZoneId={activeZoneId}
              onSelectZone={(zId) => {
                selectCampus(activeCampus.id, zId);
                toast.success("Active campus zone updated");
              }}
            />
          </CardContent>
        </Card>
      </section>

      {/* Section 2: Campus Food Pulse */}
      <section id="pulse" className="scroll-mt-24 space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <Badge variant="accent">
              <Vote aria-hidden="true" className="size-3.5" />
              CAMPUS FOOD PULSE
            </Badge>
            <h2 className="mt-2 font-display text-2xl font-bold text-ink-primary sm:text-3xl">
              Vote on Upcoming Specials &amp; Request Dishes
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Poll votes indicate student interest, not confirmed orders or guaranteed vendor
              revenue.
            </p>
          </div>
          <Link href="/vendor" className="text-sm font-semibold text-brand-primary">
            See how Vendors view Pulse demand →
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-4 md:grid-cols-2 lg:col-span-7">
            {polls.map((poll) => (
              <Card key={poll.id} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                    <span>{poll.totalVotes} interest votes (DEMO)</span>
                    <span>{poll.closesIn}</span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-ink-primary">
                    {poll.question}
                  </h3>
                  <div className="mt-4 space-y-2.5">
                    {poll.options.map((opt) => {
                      const pct =
                        poll.totalVotes > 0 ? Math.round((opt.votes / poll.totalVotes) * 100) : 0;
                      const voted = poll.userVotedOptionId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={Boolean(poll.userVotedOptionId)}
                          onClick={() => {
                            votePoll(poll.id, opt.id);
                            toast.success(`Voted for "${opt.label}" (interest signal recorded)`);
                          }}
                          className={`relative w-full overflow-hidden rounded-xl border p-3 text-left transition-colors ${
                            voted
                              ? "border-brand-primary bg-brand-tint/40"
                              : "border-border-subtle bg-surface-subtle/50 hover:border-border-strong"
                          }`}
                        >
                          <div
                            className="absolute inset-y-0 left-0 bg-brand-primary/10 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                          <div className="relative flex items-center justify-between gap-2 text-sm">
                            <div>
                              <p className="font-semibold text-ink-primary">{opt.label}</p>
                              <p className="text-[11px] text-ink-muted">{opt.vendorHint}</p>
                            </div>
                            <span className="font-mono text-xs font-bold text-brand-primary">
                              {pct}%
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
                {poll.userVotedOptionId ? (
                  <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-status-success">
                    <CheckCircle2 aria-hidden="true" className="size-3.5" />
                    Interest signal recorded
                  </p>
                ) : null}
              </Card>
            ))}
          </div>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Suggest a Campus Dish</CardTitle>
              <CardDescription>
                Top-voted student suggestions appear in Vendor Overview.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newDishName.trim()) return;
                  addDishSuggestion(newDishName, newDishCategory, newDishNote);
                  setNewDishName("");
                  setNewDishNote("");
                  toast.success("Dish suggestion added to Campus Food Pulse");
                }}
                className="space-y-2.5"
              >
                <div className="grid grid-cols-3 gap-2">
                  <Input
                    className="col-span-2"
                    placeholder="e.g. Millet Masala Khichdi"
                    value={newDishName}
                    onChange={(e) => setNewDishName(e.target.value)}
                    aria-label="Dish suggestion name"
                  />
                  <Select
                    aria-label="Dish category"
                    value={newDishCategory}
                    onChange={(e) => setNewDishCategory(e.target.value as DishCategory)}
                  >
                    <option value="Snacks">Snacks</option>
                    <option value="South Indian">South Indian</option>
                    <option value="Healthy">Healthy</option>
                    <option value="Beverages">Beverages</option>
                    <option value="Rolls & Wraps">Rolls &amp; Wraps</option>
                  </Select>
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="Why students want it (optional)"
                    value={newDishNote}
                    onChange={(e) => setNewDishNote(e.target.value)}
                    aria-label="Suggestion reason"
                  />
                  <Button type="submit" size="sm" className="shrink-0">
                    <Plus aria-hidden="true" className="size-4" />
                    Submit
                  </Button>
                </div>
              </form>

              <ul className="space-y-2">
                {suggestions.map((sug) => (
                  <li
                    key={sug.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface-subtle/40 p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink-primary">
                        {sug.dishName}
                      </p>
                      <p className="truncate text-xs text-ink-muted">
                        {sug.category} · by {sug.suggestedBy}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant={sug.upvoted ? "primary" : "secondary"}
                      onClick={() => upvoteSuggestion(sug.id)}
                    >
                      <ThumbsUp aria-hidden="true" className="size-3.5" />
                      {sug.votes}
                    </Button>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Section 3: Hostel Mess Meal Token Exchange (Policy-Gated) */}
      <section id="meal-exchange" className="space-y-6">
        <div className="rounded-2xl border border-status-warning-border bg-status-warning-bg p-4 text-sm text-status-warning">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <AlertTriangle aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
              <div>
                <p className="font-semibold">
                  Hostel Mess Meal Token Exchange — Policy-Gated Pilot Feature
                </p>
                <p className="text-xs opacity-90">
                  This feature is available only when the institution and mess operator authorise
                  entitlement transfers.
                </p>
              </div>
            </div>
            <Badge variant={currentCampus.mealExchangeAuthorized ? "success" : "error"}>
              {currentCampus.shortName}:{" "}
              {currentCampus.mealExchangeAuthorized ? "PILOT AUTHORISED (DEMO)" : "POLICY DISABLED"}
            </Badge>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Ticket aria-hidden="true" className="size-5 text-brand-primary" />
                  <CardTitle>Unused Meal Entitlements</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <Select
                    aria-label="Meal type to list"
                    value={newTokenMeal}
                    onChange={(e) =>
                      setNewTokenMeal(e.target.value as MealEntitlementToken["mealType"])
                    }
                    className="min-h-9 w-auto text-xs"
                  >
                    <option value="Breakfast">Breakfast</option>
                    <option value="Lunch">Lunch</option>
                    <option value="Snacks">Snacks</option>
                    <option value="Dinner">Dinner</option>
                  </Select>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={!currentCampus.mealExchangeAuthorized}
                    onClick={() => {
                      listNewMealToken(newTokenMeal, `${currentCampus.shortName} Mess Hall`, 65);
                      toast.success("Demo meal entitlement listed");
                    }}
                  >
                    List Unused Token
                  </Button>
                </div>
              </div>
              <CardDescription>
                {currentCampus.mealExchangeAuthorized
                  ? "Transfers generate a single-use DEMO QR token and an immutable audit entry."
                  : `Transfers are currently blocked by ${currentCampus.name} administration. Enable pilot authorization in Admin Policies to test transfers.`}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {mealTokens.map((token) => (
                <div
                  key={token.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-border-subtle p-3.5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-brand-primary">
                        {token.id}
                      </span>
                      <span className="font-semibold text-ink-primary">
                        {token.mealType} · {token.hostelMess}
                      </span>
                      <Badge
                        variant={
                          token.status === "available"
                            ? "success"
                            : token.status === "requested"
                              ? "warning"
                              : "neutral"
                        }
                      >
                        {token.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">
                      Owner: {token.ownerName} · {token.dateLabel} · Value ~
                      {formatINR(token.estimatedValue)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {token.status === "available" ? (
                      <Button
                        size="sm"
                        disabled={!currentCampus.mealExchangeAuthorized}
                        onClick={() => {
                          requestMealToken(token.id);
                          toast.info(`Transfer requested for ${token.id}`);
                        }}
                      >
                        Request Transfer
                      </Button>
                    ) : null}
                    {token.status === "requested" ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={!currentCampus.mealExchangeAuthorized}
                        onClick={() => {
                          approveMealTransfer(token.id);
                          setActiveTokenQr(token.qrCodeRef);
                          toast.success(`Transfer approved · DEMO QR ${token.qrCodeRef}`);
                        }}
                      >
                        Approve Handoff
                      </Button>
                    ) : null}
                    {token.status === "transferred" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setActiveTokenQr(token.qrCodeRef)}
                      >
                        <QrCode aria-hidden="true" className="size-3.5" />
                        Show DEMO QR
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Single-Use QR &amp; Policy Audit Trail</CardTitle>
              <CardDescription>
                Every entitlement transfer is logged for institutional oversight.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {activeTokenQr ? (
                <div className="flex justify-center">
                  <DemoQr value={activeTokenQr} size={140} label="DEMO MESS ENTITLEMENT" />
                </div>
              ) : null}

              <ul className="space-y-2.5 text-xs">
                {mealAudit.map((entry) => (
                  <li
                    key={entry.id}
                    className="rounded-xl border border-border-subtle bg-surface-subtle/40 p-3"
                  >
                    <div className="flex items-center justify-between font-semibold text-ink-primary">
                      <span>{entry.action}</span>
                      <span className="font-mono text-[11px] text-brand-primary">
                        {entry.tokenId}
                      </span>
                    </div>
                    <p className="mt-1 text-ink-secondary">{entry.actor}</p>
                    <p className="mt-0.5 text-[11px] text-ink-muted">{entry.policyNote}</p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
