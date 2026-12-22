import { getEligibleVendors } from "@/lib/services/policy-engine";
import { formatINR } from "@/lib/utils/format";
import type { AssistantMessage, Campus, MenuItem, Vendor } from "@/types/campus";

interface AssistantInput {
  prompt: string;
  campus: Campus;
  zoneName: string;
  vendors: Vendor[];
  menuItems: MenuItem[];
}

export function runDemoAssistant({
  prompt,
  campus,
  zoneName,
  vendors,
  menuItems,
}: AssistantInput): Omit<AssistantMessage, "id" | "sender" | "timestamp"> {
  const q = prompt.toLowerCase();
  const eligibleVendors = getEligibleVendors(vendors, campus);
  const eligibleVendorIds = new Set(eligibleVendors.map((v) => v.id));
  const liveItems = menuItems.filter(
    (m) => m.available && m.stock > 0 && eligibleVendorIds.has(m.vendorId)
  );

  // Extract price cap e.g. "under 150", "under ₹100", "below 200"
  const priceMatch = q.match(/(?:under|below|within|max|<=)\s*₹?\s*(\d+)/);
  const maxPrice = priceMatch?.[1] ? Number(priceMatch[1]) : undefined;

  // Extract time cap e.g. "20 min", "15 minutes"
  const timeMatch = q.match(/(\d+)\s*(?:min|mins|minute|minutes)/);
  const maxMins = timeMatch?.[1] ? Number(timeMatch[1]) : undefined;

  // Intent: food partner matching
  if (
    q.includes("partner") ||
    q.includes("two people") ||
    q.includes("order with") ||
    q.includes("match")
  ) {
    return {
      intent: "find_food_partners",
      text: `I found compatible students near ${zoneName} at ${campus.shortName} who are also looking to order together and split fees. Mutual consent and privacy controls are active (phone numbers remain hidden).`,
      suggestedActions: [
        { label: "Open Food Partner Matching", href: "/matching" },
        { label: "Start a Group Order", href: "/group-order" },
      ],
      toolTrace: { tool: "find_food_partners", latencyMs: 64 },
    };
  }

  // Intent: group order / pizza
  if (
    q.includes("group order") ||
    q.includes("split") ||
    q.includes("party") ||
    q.includes("pizza")
  ) {
    const pizzaItems = liveItems.filter(
      (i) => i.category === "Pizza & Sharing" || i.name.toLowerCase().includes("pizza") || i.combo
    );
    return {
      intent: "create_group_order",
      text:
        pizzaItems.length > 0
          ? `Great idea! Here are group-friendly sharing options approved under ${campus.shortName}'s ${campus.operatingMode.toUpperCase()} mode. You can launch a shared cart where everyone adds their own items and splits fees transparently.`
          : `Pizza sharing vendors are currently restricted under ${campus.shortName}'s ${campus.operatingMode.toUpperCase()} mode. Switch to Restricted or Open campus mode in Admin, or start a group order from an internal canteen combo!`,
      recommendedItemIds: (pizzaItems.length > 0 ? pizzaItems : liveItems.filter((i) => i.combo))
        .slice(0, 3)
        .map((i) => i.id),
      suggestedActions: [
        { label: "Launch Group Order", href: "/group-order" },
        { label: "Explore Discovery", href: "/discover" },
      ],
      toolTrace: { tool: "create_group_order", latencyMs: 82 },
    };
  }

  // Intent: shortest queue / wait time
  if (
    q.includes("queue") ||
    q.includes("fastest") ||
    q.includes("shortest") ||
    q.includes("quickest") ||
    q.includes("wait")
  ) {
    const sortedVendors = [...eligibleVendors].sort(
      (a, b) => a.avgPrepMins - b.avgPrepMins || a.queueCount - b.queueCount
    );
    const fastest = sortedVendors[0];
    return {
      intent: "estimate_preparation_time",
      text: fastest
        ? `${fastest.name} currently has the shortest simulated queue (${fastest.queueCount} orders waiting, ~${fastest.avgPrepMins} min prep time). Note: queue telemetry is DEMO DATA.`
        : "No approved open vendors were found for this campus mode.",
      recommendedVendorIds: sortedVendors.slice(0, 3).map((v) => v.id),
      suggestedActions: fastest
        ? [
            { label: `Open ${fastest.name}`, href: `/restaurant/${fastest.slug}` },
            { label: "Browse All Vendors", href: "/discover" },
          ]
        : [{ label: "Check Campus Mode", href: "/admin/campus" }],
      toolTrace: { tool: "estimate_preparation_time", latencyMs: 47 },
    };
  }

  // Filter items by prompt semantics
  let filtered = [...liveItems];
  const reasons: string[] = [];

  if (q.includes("veg") && !q.includes("non-veg") && !q.includes("non veg")) {
    filtered = filtered.filter((i) => i.dietary === "veg" || i.dietary === "vegan");
    reasons.push("vegetarian");
  }
  if (q.includes("healthy") || q.includes("light") || q.includes("protein") || q.includes("fit")) {
    const healthy = filtered.filter(
      (i) => i.healthy || (i.calories !== undefined && i.calories <= 450)
    );
    if (healthy.length > 0) filtered = healthy;
    reasons.push("lighter/healthy");
  }
  if (q.includes("biryani")) {
    filtered = filtered.filter((i) => i.name.toLowerCase().includes("biryani"));
    reasons.push("biryani");
  } else if (q.includes("dosa") || q.includes("idli") || q.includes("breakfast")) {
    filtered = filtered.filter((i) => i.category === "South Indian");
    reasons.push("South Indian");
  } else if (
    q.includes("chai") ||
    q.includes("tea") ||
    q.includes("coffee") ||
    q.includes("juice") ||
    q.includes("drink")
  ) {
    filtered = filtered.filter((i) => i.category === "Beverages");
    reasons.push("beverages");
  } else if (
    q.includes("snack") ||
    q.includes("momo") ||
    q.includes("roll") ||
    q.includes("sandwich")
  ) {
    filtered = filtered.filter((i) => i.category === "Snacks" || i.category === "Rolls & Wraps");
    reasons.push("snacks & wraps");
  }

  if (maxPrice !== undefined) {
    filtered = filtered.filter((i) => i.price <= maxPrice);
    reasons.push(`under ${formatINR(maxPrice)}`);
  }

  if (maxMins !== undefined) {
    filtered = filtered.filter((i) => i.prepMins <= maxMins);
    reasons.push(`ready in ≤${maxMins} min`);
  }

  if (q.includes("hostel") || q.includes("near me") || q.includes("nearby")) {
    reasons.push(`serving ${zoneName}`);
  }

  filtered.sort((a, b) => b.rating - a.rating || a.price - b.price);
  const top = filtered.slice(0, 4);

  if (top.length === 0) {
    const fallback = [...liveItems].sort((a, b) => a.price - b.price).slice(0, 3);
    return {
      intent: "search_restaurants",
      text: `I couldn't find an exact match for ${reasons.join(", ") || "that request"} in ${campus.shortName}'s current ${campus.operatingMode.toUpperCase()} campus mode. Here are the closest affordable approved picks available right now.`,
      recommendedItemIds: fallback.map((i) => i.id),
      suggestedActions: [
        { label: "Open Full Discovery", href: "/discover" },
        { label: "Check Campus Policy", href: "/admin/campus" },
      ],
      toolTrace: { tool: "search_restaurants", latencyMs: 58 },
    };
  }

  const labelSummary = reasons.length > 0 ? reasons.join(" · ") : "popular campus picks";
  return {
    intent: "search_restaurants",
    text: `Here are ${top.length} grounded demo recommendations (${labelSummary}) available at ${campus.shortName} under ${campus.operatingMode.toUpperCase()} mode. Tap any card to add directly to your cart.`,
    recommendedItemIds: top.map((i) => i.id),
    suggestedActions: [
      { label: "View Cart & Checkout", href: "/checkout" },
      { label: "Compare in Discovery", href: "/discover" },
    ],
    toolTrace: { tool: "search_restaurants", latencyMs: 53 },
  };
}
