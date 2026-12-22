import { expect, test, type Page } from "@playwright/test";

const ALL_ROUTES = [
  "/",
  "/campus",
  "/student",
  "/assistant",
  "/discover",
  "/restaurant/nizam-campus-biryani",
  "/matching",
  "/group-order",
  "/checkout",
  "/tracking",
  "/orders",
  "/wallet",
  "/loyalty",
  "/notifications",
  "/profile",
  "/vendor",
  "/vendor/orders",
  "/vendor/menu",
  "/vendor/inventory",
  "/vendor/analytics",
  "/vendor/offers",
  "/admin",
  "/admin/campus",
  "/admin/vendors",
  "/admin/policies",
  "/admin/analytics",
  "/admin/users",
  "/admin/reports",
  "/integrations",
  "/demo",
];

function trackErrors(page: Page) {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const failedRequests: string[] = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text());
    }
  });
  page.on("pageerror", (err) => {
    pageErrors.push(err.message);
  });
  page.on("response", (res) => {
    if (res.status() >= 400 && !res.url().includes("favicon")) {
      failedRequests.push(`${res.status()} ${res.url()}`);
    }
    if (res.status() === 404 && res.url().includes("favicon")) {
      failedRequests.push(`${res.status()} ${res.url()}`);
    }
  });

  return { consoleErrors, pageErrors, failedRequests };
}

test.describe("Swiggy Campus Release-Readiness E2E", () => {
  test("complete student ordering journey from campus selection to simulated QR pickup", async ({
    page,
  }) => {
    const errs = trackErrors(page);

    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: /Campus food/i })).toBeVisible();

    // Campus verification
    await page.goto("/campus");
    await expect(page.getByRole("heading", { name: /Select & Verify Your Campus/i })).toBeVisible();
    await page.getByLabel("Demo Student Name").fill("Audit Student");
    await page.getByLabel("Demo Roll / Student ID").fill("CS24AUDIT-DEMO");
    await page.getByRole("button", { name: /Verify & Enter Student Home/i }).click();
    await expect(page).toHaveURL(/\/student$/);
    await expect(page.getByRole("heading", { name: /Good to see you, Audit/i })).toBeVisible();

    // AI Food Assistant
    await page.getByRole("link", { name: /Ask AI Food Assistant/i }).click();
    await expect(page).toHaveURL(/\/assistant$/);
    await page.getByRole("button", { name: "Find biryani under ₹150" }).click();
    await expect(page.getByText(/SIMULATED TOOL: search_restaurants/i).first()).toBeVisible();

    // Discovery + filters + add to cart
    await page.goto("/discover?maxPrep=10");
    await expect(page.getByRole("heading", { name: /Campus Food Discovery/i })).toBeVisible();
    const prepSlider = page.locator("#prep-range");
    await expect(prepSlider).toHaveValue("10");
    await page.getByRole("button", { name: "Pure Veg Only" }).click();
    await expect(page.getByRole("button", { name: "Pure Veg Only" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );

    // Restaurant detail + add item
    await page.goto("/restaurant/nizam-campus-biryani");
    await expect(page.getByRole("heading", { name: /Deccan Handi Canteen/i })).toBeVisible();
    await page.getByRole("button", { name: "Add" }).first().click();

    // Checkout + place simulated order
    await page.goto("/checkout");
    await expect(page.getByRole("heading", { name: /Smart Campus Checkout/i })).toBeVisible();
    await page.getByRole("button", { name: /Apply/i }).click();
    await page.getByRole("button", { name: /Confirm & Place Demo Order/i }).click();
    await expect(page.getByRole("heading", { name: /Order SC-\d+ Confirmed!/i })).toBeVisible();
    const headingText = await page.locator("h1").innerText();
    const orderId = headingText.match(/SC-\d+/)?.[0];
    expect(orderId).toBeTruthy();

    // Vendor advances order status -> reflected in Student tracking
    await page.goto("/vendor/orders");
    const orderCard = page
      .locator("div", { hasText: orderId! })
      .filter({ has: page.getByRole("button", { name: "Accept Order" }) })
      .first();
    await orderCard.getByRole("button", { name: "Accept Order" }).click();
    await expect(page.getByRole("button", { name: "Start Preparing" }).first()).toBeVisible();
    await page.getByRole("button", { name: "Start Preparing" }).first().click();
    await expect(page.getByRole("button", { name: "Mark Ready for Pickup" }).first()).toBeVisible();

    // Tracking shows updated status + simulated QR verification
    await page.goto("/tracking");
    await expect(page.getByText(orderId!).first()).toBeVisible();
    await expect(page.getByText(/DEMO PICKUP QR — NOT REAL/i)).toBeVisible();
    await expect(page.getByText(/Kitchen is actively preparing items/i)).toBeVisible();
    await page.getByRole("button", { name: "One-Click Simulate QR Scan" }).click();
    await expect(page.getByRole("button", { name: "One-Click Simulate QR Scan" })).toBeDisabled();
    await expect(page.getByText("Completed").first()).toBeVisible();

    expect(errs.consoleErrors).toEqual([]);
    expect(errs.pageErrors).toEqual([]);
    expect(errs.failedRequests).toEqual([]);
  });

  test("campus mode changes affect student discovery and checkout policy options", async ({
    page,
  }) => {
    const errs = trackErrors(page);

    // Add external restaurant item while IITH is in Restricted mode
    await page.goto("/restaurant/woodfire-crust-co");
    await expect(page.getByText(/Eligible in Active Campus Mode/i)).toBeVisible();
    await page.getByRole("button", { name: "Add" }).first().click();

    // Verify Open mode offers Direct Hostel Delivery in checkout
    await page.goto("/admin/campus");
    await page.getByRole("button", { name: /OPEN CAMPUS/i }).click();
    await expect(page.getByText(/Under OPEN mode, 7 of 7 approved vendors/i)).toBeVisible();

    await page.goto("/checkout");
    await expect(page.getByRole("button", { name: /Direct Hostel Delivery/i })).toBeVisible();

    // Switch to Closed mode -> external vendor hidden in discovery & blocked in checkout
    await page.goto("/admin/campus");
    await page.getByRole("button", { name: /CLOSED CAMPUS/i }).click();
    await expect(page.getByText(/Under CLOSED mode, 5 of 7 approved vendors/i)).toBeVisible();

    await page.goto("/discover");
    await expect(page.getByRole("heading", { name: "Woodfire Crust Co." })).toHaveCount(0);

    await page.goto("/checkout");
    await expect(page.getByText(/Policy Blocked:/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /Confirm & Place Demo Order/i })).toBeDisabled();
    await expect(page.getByRole("button", { name: /Direct Hostel Delivery/i })).toHaveCount(0);

    expect(errs.consoleErrors).toEqual([]);
    expect(errs.pageErrors).toEqual([]);
    expect(errs.failedRequests).toEqual([]);
  });

  test("matching, group ordering, Food Pulse, meal-token policy gate, and MCP console", async ({
    page,
  }) => {
    const errs = trackErrors(page);

    // Food Pulse vote + dish suggestion
    await page.goto("/campus#pulse");
    await page.getByRole("button", { name: /Hyderabadi Haleem Bowls/i }).click();
    await expect(page.getByText("Interest signal recorded").first()).toBeVisible();
    await page.getByLabel("Dish suggestion name").fill("Ragi Dosa Combo");
    await page.getByRole("button", { name: "Submit" }).click();
    await expect(page.getByText("Ragi Dosa Combo")).toBeVisible();

    // Meal-token exchange is authorised on IITH -> disable via Admin Policies -> verify gated
    await expect(page.getByText(/PILOT AUTHORISED \(DEMO\)/i)).toBeVisible();
    await page.goto("/admin/policies");
    await page.getByRole("button", { name: /Disable Meal Token Exchange/i }).click();
    await page.goto("/campus#meal-exchange");
    await expect(page.getByText(/POLICY DISABLED/i)).toBeVisible();
    await expect(page.getByRole("button", { name: "Request Transfer" }).first()).toBeDisabled();

    // Re-enable and verify transfer + QR works
    await page.goto("/admin/policies");
    await page.getByRole("button", { name: /Authorise Pilot Meal Exchange/i }).click();
    await page.goto("/campus#meal-exchange");
    await page.getByRole("button", { name: "Request Transfer" }).first().click();
    await page.getByRole("button", { name: "Approve Handoff" }).first().click();
    await expect(page.getByRole("img", { name: /DEMO MESS ENTITLEMENT/i })).toBeVisible();

    // Matching
    await page.goto("/matching");
    await page.getByRole("button", { name: "Accept Match" }).click();
    await expect(
      page.getByRole("link", { name: "Start Group Order Together" }).first()
    ).toBeVisible();

    // Group Ordering
    await page.goto("/group-order");
    await expect(page.getByText("CSE Lab Lunch Split")).toBeVisible();
    await page.getByRole("button", { name: /Simulate Peer Joining/i }).click();
    await expect(page.getByRole("heading", { name: "Diya P." })).toBeVisible();

    // MCP Console
    await page.goto("/integrations");
    await page.getByLabel("Tool Name").selectOption("estimate_preparation_time");
    await page.getByRole("button", { name: /Execute Simulated Tool Call/i }).click();
    await expect(page.getByText(/Execution Trace Log \(1\)/i)).toBeVisible();
    await expect(page.getByText(/"queueEstimates"/i)).toBeVisible();

    expect(errs.consoleErrors).toEqual([]);
    expect(errs.pageErrors).toEqual([]);
    expect(errs.failedRequests).toEqual([]);
  });

  test("presentation mode, all four guided scenarios, and consistent demo reset", async ({
    page,
  }) => {
    const errs = trackErrors(page);

    await page.goto("/demo");
    await page.getByRole("button", { name: /Enable Presentation Mode/i }).click();
    await expect(
      page.getByRole("button", { name: "Exit presentation mode", exact: true })
    ).toBeVisible();
    await page.getByRole("button", { name: "Exit Presentation Mode", exact: true }).click();

    const scenarios = [
      { btn: "Start SCENARIO A", code: "SCENARIO A", url: /\/campus$/ },
      { btn: "Start SCENARIO B", code: "SCENARIO B", url: /\/matching$/ },
      { btn: "Start SCENARIO C", code: "SCENARIO C", url: /\/vendor$/ },
      { btn: "Start SCENARIO D", code: "SCENARIO D", url: /\/admin$/ },
    ];

    for (const sc of scenarios) {
      await page.goto("/demo");
      await page.getByRole("button", { name: sc.btn }).click();
      await expect(page).toHaveURL(sc.url);
      const bar = page.getByLabel("Guided demo controller");
      await expect(bar).toBeVisible();
      await expect(bar).toContainText(sc.code);
      await bar.getByRole("button", { name: "Next" }).click();
      await bar.getByRole("button", { name: "Exit guided demo" }).click();
      await expect(bar).toHaveCount(0);
    }

    // Mutate state then reset demo -> verify clean baseline persists across reload
    await page.goto("/campus");
    await page.getByRole("button", { name: /University of Hyderabad/i }).click();
    await page.getByLabel("Demo Student Name").fill("Changed User");
    await page.getByRole("button", { name: /Reset Demo/i }).click();
    await expect(page.getByLabel("Demo Student Name")).toHaveValue("Aarav Menon");
    await page.reload();
    await expect(page.getByText(/IITH · Central Food Court \(RESTRICTED\)/i)).toBeVisible();
    await expect(page.getByLabel("Cart with 1 items")).toBeVisible();

    expect(errs.consoleErrors).toEqual([]);
    expect(errs.pageErrors).toEqual([]);
    expect(errs.failedRequests).toEqual([]);
  });

  test("all routes load cleanly with loaded images, zero console errors, and no overflow", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const errs = trackErrors(page);

    await page.setViewportSize({ width: 1366, height: 768 });
    for (const route of ALL_ROUTES) {
      await page.goto(route, { waitUntil: "networkidle" });
      await expect(page.locator("h1").first()).toBeVisible();

      // Scroll through page so lazy-loaded Next.js images trigger and decode
      await page.evaluate(async () => {
        for (let y = 0; y <= document.body.scrollHeight; y += 500) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 80));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForLoadState("networkidle");

      // Ensure images on page decoded cleanly
      const brokenImgs = await page.evaluate(async () => {
        const imgs = Array.from(document.querySelectorAll("img"));
        await Promise.all(
          imgs.map((img) =>
            img.complete
              ? Promise.resolve()
              : new Promise((resolve) => {
                  img.addEventListener("load", resolve, { once: true });
                  img.addEventListener("error", resolve, { once: true });
                  setTimeout(resolve, 4000);
                })
          )
        );
        return imgs
          .filter((img) => !img.complete || img.naturalWidth === 0)
          .map((img) => img.getAttribute("src"));
      });
      expect(brokenImgs, `Broken images on ${route}`).toEqual([]);

      // Ensure no horizontal overflow at 1366x768
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(overflow, `Horizontal overflow at 1366px on ${route}`).toBe(false);
    }

    // Check mobile viewport (390x844) on core routes
    await page.setViewportSize({ width: 390, height: 844 });
    for (const route of [
      "/",
      "/campus",
      "/student",
      "/discover",
      "/vendor",
      "/admin",
      "/integrations",
    ]) {
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(overflow, `Horizontal overflow at 390px on ${route}`).toBe(false);
    }

    // Verify mobile drawer toggles cleanly
    await page.goto("/student");
    await page.getByRole("button", { name: "Open navigation menu" }).click();
    await expect(page.getByRole("button", { name: "VENDOR" })).toBeVisible();

    expect(errs.consoleErrors).toEqual([]);
    expect(errs.pageErrors).toEqual([]);
    expect(errs.failedRequests).toEqual([]);
  });
});
