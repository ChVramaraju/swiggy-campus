export type Role = "student" | "vendor" | "admin";

export type CampusOperatingMode = "closed" | "restricted" | "open";

export type OrderStatus =
  | "confirmed"
  | "accepted"
  | "preparing"
  | "ready_for_pickup"
  | "collected"
  | "cancelled"
  | "rejected";

export type PaymentMethod = "upi" | "card" | "wallet" | "cash";

export type FulfilmentType = "pickup" | "zone_delivery" | "external_delivery";

export type VendorType = "internal_canteen" | "campus_kiosk" | "approved_external";

export type VendorApprovalStatus = "approved" | "pending" | "suspended";

export type DietaryType = "veg" | "non_veg" | "vegan" | "egg";

export type DishCategory =
  | "Biryani"
  | "South Indian"
  | "Thalis & Bowls"
  | "Rolls & Wraps"
  | "Snacks"
  | "Beverages"
  | "Combos"
  | "Pizza & Sharing"
  | "Healthy";

export interface CampusZone {
  id: string;
  name: string;
  type: "hostel" | "academic" | "gate" | "food_court";
  coordinates: { x: number; y: number }; // normalized 0-100 SVG diagram coords
  activePickups?: number;
  description: string;
}

export interface Campus {
  id: string;
  name: string;
  shortName: string;
  city: string;
  state: string;
  operatingMode: CampusOperatingMode;
  studentCountDemo: number;
  operatingHours: string;
  deliveryRules: string;
  zones: CampusZone[];
  mealExchangeAuthorized: boolean;
  bannerTone: string;
  description: string;
}

export interface Vendor {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  type: VendorType;
  approvalStatus: VendorApprovalStatus;
  campusIds: string[];
  zoneId: string;
  rating: number;
  ratingCount: number;
  avgPrepMins: number;
  queueCount: number;
  queueLevel: "low" | "moderate" | "busy";
  kitchenCapacityPct: number;
  priceRange: "₹" | "₹₹" | "₹₹₹";
  cuisines: string[];
  coverImage: string;
  isOpen: boolean;
  openHours: string;
  supportsPickup: boolean;
  supportsZoneDelivery: boolean;
  featured?: boolean;
  specialNote?: string;
}

export interface MenuItem {
  id: string;
  vendorId: string;
  name: string;
  description: string;
  category: DishCategory;
  price: number;
  originalPrice?: number;
  dietary: DietaryType;
  image: string;
  rating: number;
  prepMins: number;
  stock: number;
  lowStockThreshold: number;
  available: boolean;
  popular?: boolean;
  trending?: boolean;
  healthy?: boolean;
  combo?: boolean;
  calories?: number;
}

export interface CartItem {
  menuItemId: string;
  vendorId: string;
  name: string;
  price: number;
  quantity: number;
  dietary: DietaryType;
  image: string;
  prepMins: number;
}

export interface OrderTimelineEvent {
  status: OrderStatus;
  timestamp: string;
  note: string;
  actor: "student" | "vendor" | "system";
}

export interface Order {
  id: string;
  vendorId: string;
  vendorName: string;
  campusId: string;
  zoneId: string;
  zoneName: string;
  studentName: string;
  studentId: string;
  items: CartItem[];
  fulfilmentType: FulfilmentType;
  paymentMethod: PaymentMethod;
  subtotal: number;
  discount: number;
  couponCode?: string;
  platformFee: number;
  deliveryFee: number;
  tax: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  estimatedReadyMins: number;
  pickupToken: string;
  isGroupOrder?: boolean;
  groupOrderId?: string;
  timeline: OrderTimelineEvent[];
}

export interface StudentPartnerProfile {
  id: string;
  name: string;
  initials: string;
  year: string;
  department: string;
  hostelZone: string;
  preferredCuisines: string[];
  budgetMin: number;
  budgetMax: number;
  preferredTime: string;
  dietary: "veg" | "non_veg" | "any";
  groupSizePref: number;
  matchNote: string;
  expiresInMins: number;
  requestStatus: "none" | "sent" | "incoming" | "matched" | "declined" | "blocked";
  chatPreview: { sender: "them" | "you"; text: string; time: string }[];
}

export interface GroupParticipant {
  id: string;
  name: string;
  initials: string;
  hostelZone: string;
  isLeader?: boolean;
  status: "adding" | "ready" | "paid_demo";
  items: { menuItemId: string; name: string; price: number; quantity: number }[];
}

export interface GroupOrder {
  id: string;
  code: string;
  title: string;
  vendorId: string;
  vendorName: string;
  campusId: string;
  zoneId: string;
  zoneName: string;
  status: "waiting" | "adding" | "ready" | "confirmed" | "placed";
  deadlineMins: number;
  participants: GroupParticipant[];
  sharedDeliveryFee: number;
  groupDiscountPct: number;
}

export interface WalletTransaction {
  id: string;
  title: string;
  amount: number; // positive credit, negative debit
  type: "credit" | "debit";
  timestamp: string;
  note: string;
}

export interface CouponOffer {
  id: string;
  code: string;
  title: string;
  description: string;
  discountType: "flat" | "percent";
  value: number;
  minOrder: number;
  pointsCost?: number;
  redeemed?: boolean;
  vendorId?: string;
  tag: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  category: "order" | "group" | "matching" | "vendor" | "offer" | "campus";
  timestamp: string;
  read: boolean;
  href?: string;
}

export interface FoodPoll {
  id: string;
  question: string;
  closesIn: string;
  totalVotes: number;
  userVotedOptionId?: string;
  options: { id: string; label: string; vendorHint: string; votes: number }[];
}

export interface DishSuggestion {
  id: string;
  dishName: string;
  category: DishCategory;
  suggestedBy: string;
  votes: number;
  upvoted?: boolean;
  note: string;
}

export interface MealEntitlementToken {
  id: string;
  mealType: "Breakfast" | "Lunch" | "Snacks" | "Dinner";
  dateLabel: string;
  hostelMess: string;
  ownerName: string;
  status: "available" | "requested" | "transferred" | "redeemed";
  qrCodeRef: string;
  requestedBy?: string;
  estimatedValue: number;
}

export interface MealTransferAudit {
  id: string;
  tokenId: string;
  action: string;
  actor: string;
  timestamp: string;
  policyNote: string;
}

export interface VendorPromotion {
  id: string;
  vendorId: string;
  title: string;
  code: string;
  discountLabel: string;
  windowLabel: string;
  active: boolean;
  redemptions: number;
}

export interface ModerationReport {
  id: string;
  reporter: string;
  targetName: string;
  reason: string;
  status: "open" | "reviewed" | "resolved";
  timestamp: string;
}

export interface McpToolExecutionLog {
  id: string;
  toolName: string;
  service: string;
  status: "success" | "simulated_blocked";
  latencyMs: number;
  timestamp: string;
  requestPayload: Record<string, unknown>;
  responsePayload: Record<string, unknown>;
}

export type DemoScenarioId = "student_journey" | "food_partner" | "vendor_ops" | "admin_gov";

export interface DemoStep {
  title: string;
  description: string;
  route: string;
  role: Role;
  hint: string;
}

export interface DemoScenario {
  id: DemoScenarioId;
  code: string;
  title: string;
  subtitle: string;
  role: Role;
  duration: string;
  steps: DemoStep[];
}

export interface AssistantMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  timestamp: string;
  intent?: string;
  recommendedItemIds?: string[];
  recommendedVendorIds?: string[];
  suggestedActions?: { label: string; href: string }[];
  toolTrace?: { tool: string; latencyMs: number };
}

export interface StudentProfile {
  name: string;
  studentId: string;
  email: string;
  department: string;
  year: string;
  verified: boolean;
  dietaryPreference: "all" | "veg" | "non_veg";
  matchingOptIn: boolean;
  hidePhoneFromPeers: boolean;
  shareZoneOnly: boolean;
  streakDays: number;
  loyaltyPoints: number;
  campusPassActive: boolean;
}
