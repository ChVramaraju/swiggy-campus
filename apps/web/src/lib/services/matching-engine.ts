import type { StudentPartnerProfile } from "@/types/campus";

export interface MatchPreferences {
  cuisine: string;
  budgetMin: number;
  budgetMax: number;
  preferredTime: string;
  dietary: "veg" | "non_veg" | "any";
  hostelZone: string;
  groupSize: number;
}

export interface ScoredPartner {
  profile: StudentPartnerProfile;
  score: number;
  reasons: string[];
}

export function scorePartnerCompatibility(
  profile: StudentPartnerProfile,
  prefs: MatchPreferences
): ScoredPartner {
  let score = 45;
  const reasons: string[] = [];

  const cuisineLower = prefs.cuisine.toLowerCase();
  const hasCuisine =
    prefs.cuisine === "Any" ||
    profile.preferredCuisines.some((c) => c.toLowerCase().includes(cuisineLower));
  if (hasCuisine && prefs.cuisine !== "Any") {
    score += 24;
    reasons.push(`both prefer ${prefs.cuisine}`);
  } else if (prefs.cuisine === "Any") {
    score += 12;
  }

  const overlapsBudget =
    profile.budgetMax >= prefs.budgetMin && profile.budgetMin <= prefs.budgetMax;
  if (overlapsBudget) {
    score += 16;
    reasons.push(
      `overlapping ₹${Math.max(profile.budgetMin, prefs.budgetMin)}–₹${Math.min(profile.budgetMax, prefs.budgetMax)} budget`
    );
  }

  if (profile.preferredTime.toLowerCase() === prefs.preferredTime.toLowerCase()) {
    score += 10;
    reasons.push(`ordering around ${prefs.preferredTime.toLowerCase()}`);
  }

  if (prefs.dietary === "any" || profile.dietary === "any" || profile.dietary === prefs.dietary) {
    score += 5;
  } else {
    score -= 12;
  }

  if (
    prefs.hostelZone !== "Any Zone" &&
    profile.hostelZone.toLowerCase() === prefs.hostelZone.toLowerCase()
  ) {
    score += 6;
    reasons.push(`same zone (${profile.hostelZone})`);
  }

  const clamped = Math.max(42, Math.min(98, score));
  if (reasons.length === 0) {
    reasons.push(profile.matchNote);
  }

  return { profile, score: clamped, reasons };
}
