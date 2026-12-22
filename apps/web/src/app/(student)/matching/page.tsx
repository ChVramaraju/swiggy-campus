"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Ban,
  Check,
  Clock,
  Flag,
  Lock,
  MessageSquare,
  Send,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { scorePartnerCompatibility } from "@/lib/services/matching-engine";
import { useCampusStore } from "@/stores/campus-store";

export default function MatchingPage() {
  const campuses = useCampusStore((s) => s.campuses);
  const selectedCampusId = useCampusStore((s) => s.selectedCampusId);
  const partners = useCampusStore((s) => s.partners);
  const studentProfile = useCampusStore((s) => s.studentProfile);
  const sendPartnerRequest = useCampusStore((s) => s.sendPartnerRequest);
  const respondPartnerRequest = useCampusStore((s) => s.respondPartnerRequest);
  const sendPartnerMessage = useCampusStore((s) => s.sendPartnerMessage);
  const blockPartner = useCampusStore((s) => s.blockPartner);
  const reportPartner = useCampusStore((s) => s.reportPartner);
  const updateProfilePrivacy = useCampusStore((s) => s.updateProfilePrivacy);

  const campus = campuses.find((c) => c.id === selectedCampusId) ?? campuses[0]!;

  const [cuisine, setCuisine] = useState("Biryani");
  const [budgetMin, setBudgetMin] = useState(110);
  const [budgetMax, setBudgetMax] = useState(180);
  const [preferredTime, setPreferredTime] = useState("Lunch");
  const [dietary, setDietary] = useState<"any" | "veg" | "non_veg">("any");
  const [hostelZone, setHostelZone] = useState("Any Zone");
  const [groupSize, setGroupSize] = useState(3);
  const [chatDrafts, setChatDrafts] = useState<Record<string, string>>({});

  const scoredPartners = useMemo(() => {
    return partners
      .filter((p) => p.requestStatus !== "blocked")
      .map((p) =>
        scorePartnerCompatibility(p, {
          cuisine,
          budgetMin,
          budgetMax,
          preferredTime,
          dietary,
          hostelZone,
          groupSize,
        })
      )
      .sort((a, b) => b.score - a.score);
  }, [partners, cuisine, budgetMin, budgetMax, preferredTime, dietary, hostelZone, groupSize]);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">MUTUAL OPT-IN · DEMO PROFILES</Badge>
            <Badge variant="success">
              <Lock aria-hidden="true" className="size-3" />
              Phone Numbers Hidden
            </Badge>
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink-primary sm:text-4xl">
            Food Partner Matching
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-muted">
            Find campus peers ordering similar cuisines at matching budgets and times to split fees
            and unlock group combos safely. Fictional demo profiles only.
          </p>
        </div>

        <Button asChild>
          <Link href="/group-order">Open Shared Group Order →</Link>
        </Button>
      </div>

      {/* Preferences & Privacy Bar */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader>
            <CardTitle>Your Matching Preferences</CardTitle>
            <CardDescription>
              Adjust preferences to dynamically recalculate compatibility.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="match-cuisine"
                className="mb-1 block text-xs font-semibold text-ink-secondary"
              >
                Preferred Cuisine
              </label>
              <Select
                id="match-cuisine"
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
              >
                <option value="Any">Any Cuisine</option>
                <option value="Biryani">Biryani</option>
                <option value="South Indian">South Indian</option>
                <option value="Pizza & Sharing">Pizza &amp; Sharing</option>
                <option value="Healthy">Healthy Bowls</option>
                <option value="Snacks">Snacks &amp; Momos</option>
              </Select>
            </div>

            <div>
              <label
                htmlFor="match-time"
                className="mb-1 block text-xs font-semibold text-ink-secondary"
              >
                Preferred Time
              </label>
              <Select
                id="match-time"
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
              >
                <option value="Breakfast">Breakfast</option>
                <option value="Lunch">Lunch</option>
                <option value="Dinner">Dinner</option>
                <option value="Late Night">Late Night</option>
              </Select>
            </div>

            <div>
              <label
                htmlFor="match-diet"
                className="mb-1 block text-xs font-semibold text-ink-secondary"
              >
                Dietary Preference
              </label>
              <Select
                id="match-diet"
                value={dietary}
                onChange={(e) => setDietary(e.target.value as typeof dietary)}
              >
                <option value="any">Any</option>
                <option value="veg">Vegetarian</option>
                <option value="non_veg">Non-Vegetarian</option>
              </Select>
            </div>

            <div>
              <label
                htmlFor="match-zone"
                className="mb-1 block text-xs font-semibold text-ink-secondary"
              >
                Campus / Hostel Zone
              </label>
              <Select
                id="match-zone"
                value={hostelZone}
                onChange={(e) => setHostelZone(e.target.value)}
              >
                <option value="Any Zone">Any Zone</option>
                {campus.zones.map((z) => (
                  <option key={z.id} value={z.name}>
                    {z.name}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label
                htmlFor="match-budget"
                className="mb-1 block text-xs font-semibold text-ink-secondary"
              >
                Budget Range (₹{budgetMin}–₹{budgetMax})
              </label>
              <div className="flex items-center gap-2">
                <Input
                  id="match-budget"
                  type="number"
                  min={50}
                  max={500}
                  value={budgetMin}
                  onChange={(e) => setBudgetMin(Number(e.target.value))}
                  aria-label="Minimum budget"
                />
                <span className="text-ink-muted">–</span>
                <Input
                  type="number"
                  min={60}
                  max={600}
                  value={budgetMax}
                  onChange={(e) => setBudgetMax(Number(e.target.value))}
                  aria-label="Maximum budget"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="match-group"
                className="mb-1 block text-xs font-semibold text-ink-secondary"
              >
                Group Size Target
              </label>
              <Select
                id="match-group"
                value={String(groupSize)}
                onChange={(e) => setGroupSize(Number(e.target.value))}
              >
                <option value="2">2 students</option>
                <option value="3">3 students</option>
                <option value="4">4 students</option>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <div className="flex items-center gap-2 text-brand-primary">
              <ShieldCheck aria-hidden="true" className="size-5" />
              <CardTitle>Consent &amp; Privacy Controls</CardTitle>
            </div>
            <CardDescription>Safety-first campus matching rules</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <label className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle p-3">
              <span className="font-medium text-ink-primary">Opt-in to matching pool</span>
              <input
                type="checkbox"
                checked={studentProfile.matchingOptIn}
                onChange={(e) => updateProfilePrivacy({ matchingOptIn: e.target.checked })}
                className="size-4 accent-brand-primary"
              />
            </label>
            <label className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle p-3">
              <span className="font-medium text-ink-primary">Hide phone number from peers</span>
              <input
                type="checkbox"
                checked={studentProfile.hidePhoneFromPeers}
                onChange={(e) => updateProfilePrivacy({ hidePhoneFromPeers: e.target.checked })}
                className="size-4 accent-brand-primary"
              />
            </label>
            <label className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle p-3">
              <span className="font-medium text-ink-primary">Share campus zone only</span>
              <input
                type="checkbox"
                checked={studentProfile.shareZoneOnly}
                onChange={(e) => updateProfilePrivacy({ shareZoneOnly: e.target.checked })}
                className="size-4 accent-brand-primary"
              />
            </label>
          </CardContent>
        </Card>
      </div>

      {/* Partner Cards */}
      {!studentProfile.matchingOptIn ? (
        <Card className="text-center">
          <p className="text-sm font-semibold text-ink-primary">
            You are currently opted out of Food Partner Matching.
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Enable &quot;Opt-in to matching pool&quot; above to view compatible demo peers.
          </p>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {scoredPartners.map(({ profile, score, reasons }) => (
            <Card key={profile.id} className="flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-brand-tint font-display text-base font-bold text-brand-primary">
                      {profile.initials}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-display text-lg font-bold text-ink-primary">
                          {profile.name}
                        </h2>
                        <Badge
                          variant={
                            profile.requestStatus === "matched"
                              ? "success"
                              : profile.requestStatus === "incoming"
                                ? "warning"
                                : profile.requestStatus === "sent"
                                  ? "accent"
                                  : "neutral"
                          }
                        >
                          {profile.requestStatus === "none"
                            ? "Suggested"
                            : profile.requestStatus.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-xs text-ink-muted">
                        {profile.department} · {profile.year} · {profile.hostelZone}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-display text-2xl font-extrabold text-brand-primary">
                      {score}%
                    </span>
                    <p className="text-[11px] font-semibold text-ink-muted">match</p>
                  </div>
                </div>

                {/* Compatibility Explanation */}
                <div className="rounded-xl border border-brand-primary/20 bg-brand-tint/40 p-3 text-xs text-ink-primary">
                  <span className="font-bold text-brand-primary">{score}% match</span> —{" "}
                  {reasons.join(", ")}.
                </div>

                <div className="flex flex-wrap gap-2 text-xs text-ink-secondary">
                  <span className="rounded-lg bg-surface-subtle px-2.5 py-1">
                    Budget: ₹{profile.budgetMin}–₹{profile.budgetMax}
                  </span>
                  <span className="rounded-lg bg-surface-subtle px-2.5 py-1">
                    Time: {profile.preferredTime}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-surface-subtle px-2.5 py-1">
                    <Users aria-hidden="true" className="size-3" />
                    Prefers {profile.groupSizePref}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-surface-subtle px-2.5 py-1 text-status-warning">
                    <Clock aria-hidden="true" className="size-3" />
                    Expires in {profile.expiresInMins}m
                  </span>
                </div>

                {/* Chat preview for incoming or matched */}
                {(profile.requestStatus === "matched" || profile.requestStatus === "incoming") && (
                  <div className="space-y-2 rounded-xl border border-border-subtle bg-surface-subtle/50 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted">
                      <MessageSquare aria-hidden="true" className="size-3.5" />
                      In-app coordination preview (phone hidden)
                    </div>
                    {profile.chatPreview.map((m, idx) => (
                      <div
                        key={idx}
                        className={`rounded-lg px-2.5 py-1.5 text-xs ${
                          m.sender === "you"
                            ? "ml-6 bg-brand-primary text-brand-primary-foreground"
                            : "mr-6 bg-surface-card text-ink-primary"
                        }`}
                      >
                        <p>{m.text}</p>
                      </div>
                    ))}
                    {profile.requestStatus === "matched" ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const text = chatDrafts[profile.id] ?? "";
                          if (!text.trim()) return;
                          sendPartnerMessage(profile.id, text);
                          setChatDrafts((prev) => ({ ...prev, [profile.id]: "" }));
                        }}
                        className="flex gap-2 pt-1"
                      >
                        <Input
                          aria-label={`Message ${profile.name}`}
                          placeholder="Coordinate pickup or group cart..."
                          value={chatDrafts[profile.id] ?? ""}
                          onChange={(e) =>
                            setChatDrafts((prev) => ({ ...prev, [profile.id]: e.target.value }))
                          }
                          className="min-h-9 text-xs"
                        />
                        <Button type="submit" size="sm">
                          <Send aria-hidden="true" className="size-3.5" />
                        </Button>
                      </form>
                    ) : null}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
                <div className="flex flex-wrap gap-2">
                  {profile.requestStatus === "incoming" ? (
                    <>
                      <Button
                        size="sm"
                        onClick={() => {
                          respondPartnerRequest(profile.id, true);
                          toast.success(`Matched with ${profile.name}!`);
                        }}
                      >
                        <Check aria-hidden="true" className="size-3.5" />
                        Accept Match
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          respondPartnerRequest(profile.id, false);
                          toast.info("Match request declined");
                        }}
                      >
                        <X aria-hidden="true" className="size-3.5" />
                        Decline
                      </Button>
                    </>
                  ) : profile.requestStatus === "none" ? (
                    <Button
                      size="sm"
                      onClick={() => {
                        sendPartnerRequest(profile.id);
                        toast.success(`Match request sent to ${profile.name} (DEMO)`);
                      }}
                    >
                      Send Match Request
                    </Button>
                  ) : profile.requestStatus === "matched" ? (
                    <Button size="sm" asChild>
                      <Link href="/group-order">Start Group Order Together</Link>
                    </Button>
                  ) : (
                    <span className="text-xs font-medium text-ink-muted">
                      Request {profile.requestStatus}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Block ${profile.name}`}
                    onClick={() => {
                      blockPartner(profile.id);
                      toast.info(`Blocked ${profile.name} in demo session`);
                    }}
                  >
                    <Ban aria-hidden="true" className="size-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Report ${profile.name}`}
                    onClick={() => {
                      reportPartner(profile.id, "Submitted via matching safety control (DEMO)");
                      toast.warning(
                        `Reported & blocked ${profile.name}. Sent to Admin Moderation.`
                      );
                    }}
                  >
                    <Flag aria-hidden="true" className="size-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
