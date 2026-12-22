export interface McpToolDefinition {
  name: string;
  service: string;
  description: string;
  defaultParams: Record<string, unknown>;
}

export const MCP_TOOLS: McpToolDefinition[] = [
  {
    name: "search_restaurants",
    service: "Campus Policy + Catalogue Adapter",
    description: "Lists vendors eligible for the currently selected campus operating mode.",
    defaultParams: { query: "biryani", maxPrepMins: 25 },
  },
  {
    name: "get_live_menu",
    service: "Vendor Catalogue Adapter",
    description: "Fetches menu items, pricing, and simulated stock counts for a vendor.",
    defaultParams: { vendorSlug: "nizam-campus-biryani" },
  },
  {
    name: "check_item_availability",
    service: "Inventory Snapshot Service",
    description: "Validates real-time demo inventory before preparing a cart.",
    defaultParams: { menuItemId: "item-chicken-biryani", quantity: 2 },
  },
  {
    name: "estimate_preparation_time",
    service: "Queue Intelligence Engine",
    description: "Returns active queue load and estimated preparation minutes by vendor.",
    defaultParams: { sortBy: "fastest" },
  },
  {
    name: "find_food_partners",
    service: "Matching Consent Service",
    description: "Returns anonymized, mutual opt-in student partner candidates.",
    defaultParams: { cuisine: "Biryani", budgetMax: 180 },
  },
  {
    name: "create_group_order",
    service: "Group Order Coordinator",
    description: "Simulates group order session state and transparent participant fee split.",
    defaultParams: { title: "Late-Night Study Fuel", deadlineMins: 15 },
  },
  {
    name: "calculate_checkout",
    service: "Pricing & Policy Engine",
    description: "Recalculates authoritative subtotal, discount, fees, tax, and INR total.",
    defaultParams: { fulfilmentType: "pickup", couponCode: "CAMPUS20" },
  },
  {
    name: "create_demo_order",
    service: "Order Lifecycle Service",
    description: "Simulates idempotent order creation (no real payment charged).",
    defaultParams: { idempotencyKey: "demo-idem-001", paymentMethod: "upi" },
  },
  {
    name: "get_order_status",
    service: "Tracking & Telemetry Service",
    description: "Retrieves the latest simulated order status and timeline events.",
    defaultParams: { latest: true },
  },
  {
    name: "verify_demo_pickup",
    service: "Pickup Token Verifier",
    description: "Validates a single-use DEMO pickup pass token and marks handoff.",
    defaultParams: { orderRef: "active" },
  },
];

export const INTEGRATION_ADAPTERS = [
  {
    id: "swiggy-commerce",
    name: "Swiggy Food Commerce",
    category: "External Partner",
    mode: "SIMULATED" as const,
    summary:
      "Authorised Swiggy ordering & catalogue bridge (mocked locally until credentials exist).",
  },
  {
    id: "catalogue",
    name: "Restaurant Catalogue",
    category: "Core Commerce",
    mode: "DEMO DATA" as const,
    summary: "Unified schema covering internal canteens, campus kiosks, and approved restaurants.",
  },
  {
    id: "order-mgmt",
    name: "Order Management",
    category: "Core Commerce",
    mode: "SIMULATED" as const,
    summary: "Idempotent order state machine enforcing valid lifecycle transitions.",
  },
  {
    id: "payment-adapter",
    name: "Payment Adapter",
    category: "Payments",
    mode: "SIMULATED" as const,
    summary: "UPI, Card, Wallet & Cash mock flows. Never collects real card credentials.",
  },
  {
    id: "maps-location",
    name: "Maps & Zone Routing",
    category: "Logistics",
    mode: "DEMO DATA" as const,
    summary: "Campus zone coordinates, gate pickup points, and hostel runner ETA simulation.",
  },
  {
    id: "notifications",
    name: "Notifications Engine",
    category: "Messaging",
    mode: "SIMULATED" as const,
    summary: "Cross-portal order alerts, group invites, matching events, and campus announcements.",
  },
  {
    id: "ai-assistant",
    name: "AI Food Assistant",
    category: "Intelligence",
    mode: "SIMULATED" as const,
    summary: "Deterministic local intent engine grounded in live demo inventory & campus mode.",
  },
  {
    id: "campus-policy",
    name: "Campus Policy Service",
    category: "Governance",
    mode: "SIMULATED" as const,
    summary: "Evaluates Closed / Restricted / Open rules and meal-token transfer permissions.",
  },
  {
    id: "vendor-ops",
    name: "Vendor Operations",
    category: "Operations",
    mode: "SIMULATED" as const,
    summary: "Live kitchen queue depth, stock synchronization, and menu controls.",
  },
  {
    id: "analytics",
    name: "Campus Analytics",
    category: "Observability",
    mode: "DEMO DATA" as const,
    summary: "Aggregate demand trends, Food Pulse interest signals, and CSV export.",
  },
];
