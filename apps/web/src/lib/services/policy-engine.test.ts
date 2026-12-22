import { describe, expect, it } from "vitest";

import { SEED_CAMPUSES, SEED_MENU_ITEMS, SEED_PARTNERS, SEED_VENDORS } from "@/lib/demo/seed";
import { runDemoAssistant } from "@/lib/services/assistant-engine";
import { scorePartnerCompatibility } from "@/lib/services/matching-engine";
import { calculateCheckoutQuote, getEligibleVendors } from "@/lib/services/policy-engine";

describe("Campus Policy Engine", () => {
  it("hides external restaurants in Closed mode and shows them in Restricted/Open", () => {
    const iith = SEED_CAMPUSES.find((c) => c.id === "iith")!;
    const uohClosed = SEED_CAMPUSES.find((c) => c.id === "uoh")!;
    const cbitOpen = SEED_CAMPUSES.find((c) => c.id === "cbit")!;

    const closedVendors = getEligibleVendors(SEED_VENDORS, uohClosed);
    const restrictedVendors = getEligibleVendors(SEED_VENDORS, iith);
    const openVendors = getEligibleVendors(SEED_VENDORS, cbitOpen);

    expect(closedVendors.some((v) => v.type === "approved_external")).toBe(false);
    expect(restrictedVendors.some((v) => v.type === "approved_external")).toBe(true);
    expect(openVendors.some((v) => v.type === "approved_external")).toBe(true);
  });

  it("calculates itemized checkout quote with discount and fees", () => {
    const quote = calculateCheckoutQuote(
      [
        {
          menuItemId: "item-chicken-biryani",
          vendorId: "v-nizam-biryani",
          name: "Hyderabadi Chicken Biryani",
          price: 139,
          quantity: 1,
          dietary: "non_veg",
          image: "/images/dish-chicken-biryani.jpg",
          prepMins: 14,
        },
      ],
      "pickup",
      "internal_canteen",
      "restricted",
      {
        id: "cpn-1",
        code: "CAMPUS20",
        title: "Flat 20",
        description: "",
        discountType: "flat",
        value: 20,
        minOrder: 99,
        tag: "Test",
      }
    );

    expect(quote.subtotal).toBe(139);
    expect(quote.discount).toBe(20);
    expect(quote.deliveryFee).toBe(0);
    expect(quote.platformFee).toBe(4);
    expect(quote.total).toBeGreaterThan(120);
  });
});

describe("Demo Assistant & Matching Engines", () => {
  it("returns grounded biryani items under 150", () => {
    const campus = SEED_CAMPUSES[0]!;
    const reply = runDemoAssistant({
      prompt: "Find biryani under ₹150",
      campus,
      zoneName: "Central Food Court",
      vendors: SEED_VENDORS,
      menuItems: SEED_MENU_ITEMS,
    });

    expect(reply.intent).toBe("search_restaurants");
    expect(reply.recommendedItemIds?.length).toBeGreaterThan(0);
    const items = (reply.recommendedItemIds ?? []).map((id) =>
      SEED_MENU_ITEMS.find((m) => m.id === id)
    );
    expect(items.every((i) => i && i.price <= 150)).toBe(true);
  });

  it("scores matching compatibility with clear reasons", () => {
    const ananya = SEED_PARTNERS[0]!;
    const scored = scorePartnerCompatibility(ananya, {
      cuisine: "Biryani",
      budgetMin: 120,
      budgetMax: 160,
      preferredTime: "Lunch",
      dietary: "any",
      hostelZone: "Any Zone",
      groupSize: 3,
    });

    expect(scored.score).toBeGreaterThanOrEqual(80);
    expect(scored.reasons.length).toBeGreaterThan(0);
  });
});
