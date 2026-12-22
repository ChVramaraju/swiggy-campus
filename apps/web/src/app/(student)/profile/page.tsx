"use client";

import Link from "next/link";
import { RotateCcw, Shield, User } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { useCampusStore } from "@/stores/campus-store";

export default function ProfilePage() {
  const studentProfile = useCampusStore((s) => s.studentProfile);
  const campuses = useCampusStore((s) => s.campuses);
  const selectedCampusId = useCampusStore((s) => s.selectedCampusId);
  const selectedZoneId = useCampusStore((s) => s.selectedZoneId);
  const updateProfilePrivacy = useCampusStore((s) => s.updateProfilePrivacy);
  const resetDemoData = useCampusStore((s) => s.resetDemoData);

  const campus = campuses.find((c) => c.id === selectedCampusId) ?? campuses[0]!;
  const zone = campus.zones.find((z) => z.id === selectedZoneId) ?? campus.zones[0];

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div>
        <Badge variant="warning">FICTIONAL DEMO PROFILE</Badge>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink-primary">
          Student Profile &amp; Privacy
        </h1>
      </div>

      <Card className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-brand-primary font-display text-xl font-bold text-white">
            <User aria-hidden="true" className="size-7" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-ink-primary">
              {studentProfile.name}
            </h2>
            <p className="text-xs text-ink-muted">
              {studentProfile.studentId} · {studentProfile.department} ({studentProfile.year})
            </p>
            <p className="mt-1 text-xs text-ink-secondary">
              {campus.name} · {zone?.name}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" asChild>
            <Link href="/campus">Switch Campus</Link>
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              resetDemoData();
              toast.success("All demo state restored to defaults");
            }}
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            Reset Demo
          </Button>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 text-brand-primary">
            <Shield aria-hidden="true" className="size-5" />
            <CardTitle>Preferences &amp; Privacy Baseline</CardTitle>
          </div>
          <CardDescription>
            Data minimisation defaults for campus matching and orders
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label
              htmlFor="profile-diet"
              className="mb-1 block text-xs font-semibold text-ink-secondary"
            >
              Default Dietary Filter
            </label>
            <Select
              id="profile-diet"
              value={studentProfile.dietaryPreference}
              onChange={(e) =>
                updateProfilePrivacy({
                  dietaryPreference: e.target.value as typeof studentProfile.dietaryPreference,
                })
              }
            >
              <option value="all">All Dishes</option>
              <option value="veg">Vegetarian Only</option>
              <option value="non_veg">Include Non-Veg</option>
            </Select>
          </div>

          <label className="flex items-center justify-between rounded-xl border border-border-subtle p-3 text-sm">
            <span>Hide phone number from matched peers</span>
            <input
              type="checkbox"
              checked={studentProfile.hidePhoneFromPeers}
              onChange={(e) => updateProfilePrivacy({ hidePhoneFromPeers: e.target.checked })}
              className="size-4 accent-brand-primary"
            />
          </label>
          <label className="flex items-center justify-between rounded-xl border border-border-subtle p-3 text-sm">
            <span>Opt-in to Food Partner Matching</span>
            <input
              type="checkbox"
              checked={studentProfile.matchingOptIn}
              onChange={(e) => updateProfilePrivacy({ matchingOptIn: e.target.checked })}
              className="size-4 accent-brand-primary"
            />
          </label>
        </CardContent>
      </Card>
    </div>
  );
}
