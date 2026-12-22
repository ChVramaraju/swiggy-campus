"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import {
  DEMO_SCENARIOS,
  SEED_ASSISTANT_MESSAGES,
  SEED_CAMPUSES,
  SEED_COUPONS,
  SEED_GROUP_ORDER,
  SEED_MEAL_AUDIT,
  SEED_MEAL_TOKENS,
  SEED_MENU_ITEMS,
  SEED_MODERATION_REPORTS,
  SEED_NOTIFICATIONS,
  SEED_ORDERS,
  SEED_PARTNERS,
  SEED_POLLS,
  SEED_PROMOTIONS,
  SEED_STUDENT_PROFILE,
  SEED_SUGGESTIONS,
  SEED_VENDORS,
  SEED_WALLET_TRANSACTIONS,
} from "@/lib/demo/seed";
import { runDemoAssistant } from "@/lib/services/assistant-engine";
import { MCP_TOOLS } from "@/lib/services/mcp-engine";
import { calculateCheckoutQuote, getEligibleVendors } from "@/lib/services/policy-engine";
import type {
  AppNotification,
  AssistantMessage,
  Campus,
  CampusOperatingMode,
  CampusZone,
  CartItem,
  CouponOffer,
  DemoScenarioId,
  DishCategory,
  DishSuggestion,
  FoodPoll,
  FulfilmentType,
  GroupOrder,
  McpToolExecutionLog,
  MealEntitlementToken,
  MealTransferAudit,
  MenuItem,
  ModerationReport,
  Order,
  OrderStatus,
  PaymentMethod,
  Role,
  StudentPartnerProfile,
  StudentProfile,
  Vendor,
  VendorPromotion,
  WalletTransaction,
} from "@/types/campus";

interface CampusStoreState {
  activeRole: Role;
  selectedCampusId: string;
  selectedZoneId: string;
  activeVendorId: string;

  campuses: Campus[];
  vendors: Vendor[];
  menuItems: MenuItem[];
  studentProfile: StudentProfile;
  cart: CartItem[];
  appliedCouponCode: string | null;
  orders: Order[];
  activeOrderId: string | null;
  partners: StudentPartnerProfile[];
  groupOrder: GroupOrder;
  coupons: CouponOffer[];
  walletBalance: number;
  walletTransactions: WalletTransaction[];
  notifications: AppNotification[];
  polls: FoodPoll[];
  suggestions: DishSuggestion[];
  mealTokens: MealEntitlementToken[];
  mealAudit: MealTransferAudit[];
  promotions: VendorPromotion[];
  reports: ModerationReport[];
  mcpLogs: McpToolExecutionLog[];
  assistantMessages: AssistantMessage[];

  activeDemoScenarioId: DemoScenarioId | null;
  activeDemoStepIndex: number;
  presentationMode: boolean;
  demoResetVersion: number;

  // Navigation & campus
  setRole: (role: Role) => void;
  selectCampus: (campusId: string, zoneId?: string) => void;
  verifyCampusStudent: (params: {
    campusId: string;
    zoneId: string;
    studentName: string;
    studentId: string;
  }) => void;
  setActiveVendorId: (vendorId: string) => void;
  setCampusMode: (campusId: string, mode: CampusOperatingMode) => void;
  toggleMealExchangeAuth: (campusId: string) => void;
  addPickupZone: (campusId: string, zone: Omit<CampusZone, "id">) => void;

  // Admin vendor & moderation
  approveVendor: (vendorId: string) => void;
  suspendVendor: (vendorId: string) => void;
  rejectVendor: (vendorId: string) => void;
  resolveModerationReport: (reportId: string, status: ModerationReport["status"]) => void;

  // Cart & orders
  addToCart: (item: MenuItem, qty?: number) => void;
  updateCartQty: (menuItemId: string, qty: number) => void;
  removeFromCart: (menuItemId: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string | null) => boolean;
  placeDemoOrder: (params: {
    fulfilmentType: FulfilmentType;
    paymentMethod: PaymentMethod;
    zoneId?: string;
  }) => Order | null;
  setActiveOrderId: (orderId: string) => void;
  advanceOrderStatus: (orderId: string, nextStatus?: OrderStatus) => void;
  rejectOrder: (orderId: string) => void;
  verifyPickupToken: (orderId: string, token: string) => boolean;

  // Vendor menu, inventory, promotions
  addMenuItem: (item: Omit<MenuItem, "id" | "rating">) => void;
  updateMenuItem: (itemId: string, patch: Partial<MenuItem>) => void;
  deleteMenuItem: (itemId: string) => void;
  adjustMenuStock: (itemId: string, delta: number) => void;
  createPromotion: (promo: Omit<VendorPromotion, "id" | "redemptions">) => void;
  togglePromotion: (promoId: string) => void;
  deletePromotion: (promoId: string) => void;

  // Matching
  sendPartnerRequest: (partnerId: string) => void;
  respondPartnerRequest: (partnerId: string, accept: boolean) => void;
  sendPartnerMessage: (partnerId: string, text: string) => void;
  blockPartner: (partnerId: string) => void;
  reportPartner: (partnerId: string, reason: string) => void;

  // Group order
  createGroupOrder: (params: { title: string; vendorId: string; deadlineMins: number }) => void;
  addItemToGroupParticipant: (participantId: string, menuItem: MenuItem) => void;
  simulateParticipantJoin: () => void;
  removeGroupParticipant: (participantId: string) => void;
  advanceGroupStatus: () => void;
  convertGroupOrderToOrder: (paymentMethod: PaymentMethod) => Order | null;

  // Pulse
  votePoll: (pollId: string, optionId: string) => void;
  addDishSuggestion: (dishName: string, category: DishCategory, note: string) => void;
  upvoteSuggestion: (suggestionId: string) => void;

  // Meal token exchange
  requestMealToken: (tokenId: string) => void;
  approveMealTransfer: (tokenId: string) => void;
  listNewMealToken: (
    mealType: MealEntitlementToken["mealType"],
    hostelMess: string,
    estimatedValue: number
  ) => void;

  // Wallet & Loyalty
  topUpWallet: (amount: number) => void;
  redeemCouponWithPoints: (couponId: string) => boolean;
  toggleCampusPass: () => void;
  updateProfilePrivacy: (patch: Partial<StudentProfile>) => void;

  // Notifications
  pushNotification: (n: Omit<AppNotification, "id" | "timestamp" | "read">) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;

  // AI Assistant
  sendAssistantPrompt: (prompt: string) => void;

  // MCP Tool console
  executeMcpTool: (toolName: string, params?: Record<string, unknown>) => McpToolExecutionLog;

  // Demo mode & reset
  startDemoScenario: (scenarioId: DemoScenarioId) => void;
  setDemoStep: (index: number) => void;
  exitDemoScenario: () => void;
  togglePresentationMode: () => void;
  resetDemoData: () => void;
}

const ORDER_PROGRESSION: OrderStatus[] = [
  "confirmed",
  "accepted",
  "preparing",
  "ready_for_pickup",
  "collected",
];

function makeInitialData() {
  return {
    activeRole: "student" as Role,
    selectedCampusId: "iith",
    selectedZoneId: "iith-food-court",
    activeVendorId: "v-nizam-biryani",
    campuses: SEED_CAMPUSES,
    vendors: SEED_VENDORS,
    menuItems: SEED_MENU_ITEMS,
    studentProfile: SEED_STUDENT_PROFILE,
    cart: [
      {
        menuItemId: "item-masala-dosa",
        vendorId: "v-tiffin-express",
        name: "Crispy Masala Dosa",
        price: 65,
        quantity: 1,
        dietary: "veg" as const,
        image: "/images/dish-masala-dosa.jpg",
        prepMins: 7,
      },
    ],
    appliedCouponCode: null as string | null,
    orders: SEED_ORDERS,
    activeOrderId: "SC-2048",
    partners: SEED_PARTNERS,
    groupOrder: SEED_GROUP_ORDER,
    coupons: SEED_COUPONS,
    walletBalance: 845,
    walletTransactions: SEED_WALLET_TRANSACTIONS,
    notifications: SEED_NOTIFICATIONS,
    polls: SEED_POLLS,
    suggestions: SEED_SUGGESTIONS,
    mealTokens: SEED_MEAL_TOKENS,
    mealAudit: SEED_MEAL_AUDIT,
    promotions: SEED_PROMOTIONS,
    reports: SEED_MODERATION_REPORTS,
    mcpLogs: [] as McpToolExecutionLog[],
    assistantMessages: SEED_ASSISTANT_MESSAGES,
    activeDemoScenarioId: null as DemoScenarioId | null,
    activeDemoStepIndex: 0,
    presentationMode: false,
    demoResetVersion: 0,
  };
}

export const useCampusStore = create<CampusStoreState>()(
  persist(
    (set, get) => ({
      ...makeInitialData(),

      setRole: (role) => set({ activeRole: role }),

      selectCampus: (campusId, zoneId) => {
        const campus = get().campuses.find((c) => c.id === campusId);
        if (!campus) return;
        const nextZoneId =
          zoneId && campus.zones.some((z) => z.id === zoneId)
            ? zoneId
            : (campus.zones[0]?.id ?? "");
        set({ selectedCampusId: campusId, selectedZoneId: nextZoneId });
      },

      verifyCampusStudent: ({ campusId, zoneId, studentName, studentId }) => {
        set((state) => ({
          activeRole: "student",
          selectedCampusId: campusId,
          selectedZoneId: zoneId,
          studentProfile: {
            ...state.studentProfile,
            name: studentName.trim() || state.studentProfile.name,
            studentId: studentId.trim() || state.studentProfile.studentId,
            verified: true,
          },
          notifications: [
            {
              id: `notif-${Date.now()}`,
              title: "Demo Campus Verification Complete",
              message: `Verified ${studentId.trim() || "DEMO-ID"} for ${
                state.campuses.find((c) => c.id === campusId)?.name ?? campusId
              } (SIMULATED).`,
              category: "campus",
              timestamp: new Date().toISOString(),
              read: false,
              href: "/student",
            },
            ...state.notifications,
          ],
        }));
      },

      setActiveVendorId: (vendorId) => set({ activeVendorId: vendorId }),

      setCampusMode: (campusId, mode) => {
        set((state) => {
          const updated = state.campuses.map((c) =>
            c.id === campusId ? { ...c, operatingMode: mode } : c
          );
          const campus = updated.find((c) => c.id === campusId);
          return {
            campuses: updated,
            notifications: [
              {
                id: `notif-${Date.now()}`,
                title: `Campus Mode set to ${mode.toUpperCase()}`,
                message: `${campus?.shortName ?? "Campus"} policy updated. Discovery & fulfilment options refreshed (demo engine).`,
                category: "campus",
                timestamp: new Date().toISOString(),
                read: false,
                href: "/discover",
              },
              ...state.notifications,
            ],
          };
        });
      },

      toggleMealExchangeAuth: (campusId) => {
        set((state) => ({
          campuses: state.campuses.map((c) =>
            c.id === campusId ? { ...c, mealExchangeAuthorized: !c.mealExchangeAuthorized } : c
          ),
        }));
      },

      addPickupZone: (campusId, zone) => {
        set((state) => ({
          campuses: state.campuses.map((c) =>
            c.id === campusId
              ? {
                  ...c,
                  zones: [
                    ...c.zones,
                    { ...zone, id: `${campusId}-zone-${Date.now()}`, activePickups: 0 },
                  ],
                }
              : c
          ),
        }));
      },

      approveVendor: (vendorId) => {
        set((state) => {
          const target = state.vendors.find((v) => v.id === vendorId);
          return {
            vendors: state.vendors.map((v) =>
              v.id === vendorId ? { ...v, approvalStatus: "approved", isOpen: true } : v
            ),
            notifications: [
              {
                id: `notif-${Date.now()}`,
                title: `Vendor approved: ${target?.name ?? "Vendor"}`,
                message: "Now visible in student discovery subject to Campus Operating Mode.",
                category: "vendor",
                timestamp: new Date().toISOString(),
                read: false,
                href: "/discover",
              },
              ...state.notifications,
            ],
          };
        });
      },

      suspendVendor: (vendorId) => {
        set((state) => ({
          vendors: state.vendors.map((v) =>
            v.id === vendorId ? { ...v, approvalStatus: "suspended", isOpen: false } : v
          ),
        }));
      },

      rejectVendor: (vendorId) => {
        set((state) => ({
          vendors: state.vendors.filter((v) => v.id !== vendorId),
        }));
      },

      resolveModerationReport: (reportId, status) => {
        set((state) => ({
          reports: state.reports.map((r) => (r.id === reportId ? { ...r, status } : r)),
        }));
      },

      addToCart: (item, qty = 1) => {
        set((state) => {
          const existing = state.cart.find((c) => c.menuItemId === item.id);
          if (existing) {
            return {
              cart: state.cart.map((c) =>
                c.menuItemId === item.id
                  ? { ...c, quantity: Math.min(c.quantity + qty, Math.max(1, item.stock)) }
                  : c
              ),
            };
          }
          return {
            cart: [
              ...state.cart,
              {
                menuItemId: item.id,
                vendorId: item.vendorId,
                name: item.name,
                price: item.price,
                quantity: qty,
                dietary: item.dietary,
                image: item.image,
                prepMins: item.prepMins,
              },
            ],
          };
        });
      },

      updateCartQty: (menuItemId, qty) => {
        set((state) => ({
          cart:
            qty <= 0
              ? state.cart.filter((c) => c.menuItemId !== menuItemId)
              : state.cart.map((c) => (c.menuItemId === menuItemId ? { ...c, quantity: qty } : c)),
        }));
      },

      removeFromCart: (menuItemId) => {
        set((state) => ({
          cart: state.cart.filter((c) => c.menuItemId !== menuItemId),
        }));
      },

      clearCart: () => set({ cart: [], appliedCouponCode: null }),

      applyCoupon: (code) => {
        if (!code) {
          set({ appliedCouponCode: null });
          return true;
        }
        const match = get().coupons.find((c) => c.code.toUpperCase() === code.trim().toUpperCase());
        if (!match) return false;
        const subtotal = get().cart.reduce((s, i) => s + i.price * i.quantity, 0);
        if (subtotal < match.minOrder) return false;
        set({ appliedCouponCode: match.code });
        return true;
      },

      placeDemoOrder: ({ fulfilmentType, paymentMethod, zoneId }) => {
        const state = get();
        if (state.cart.length === 0) return null;

        const campus =
          state.campuses.find((c) => c.id === state.selectedCampusId) ?? state.campuses[0]!;
        const targetZoneId = zoneId ?? state.selectedZoneId;
        const zone = campus.zones.find((z) => z.id === targetZoneId) ?? campus.zones[0]!;
        const primaryVendorId = state.cart[0]!.vendorId;
        const vendor = state.vendors.find((v) => v.id === primaryVendorId);
        const coupon = state.coupons.find((c) => c.code === state.appliedCouponCode);

        const quote = calculateCheckoutQuote(
          state.cart,
          fulfilmentType,
          vendor?.type,
          campus.operatingMode,
          coupon
        );

        if (paymentMethod === "wallet" && state.walletBalance < quote.total) {
          return null;
        }

        const nextSeq = 2049 + state.orders.length;
        const orderId = `SC-${nextSeq}`;
        const token = `DEMO-QR-${Math.floor(1000 + Math.random() * 8999)}`;
        const maxPrep = Math.max(...state.cart.map((c) => c.prepMins), vendor?.avgPrepMins ?? 12);
        const nowIso = new Date().toISOString();

        const order: Order = {
          id: orderId,
          vendorId: primaryVendorId,
          vendorName: vendor?.name ?? "Campus Canteen",
          campusId: campus.id,
          zoneId: zone.id,
          zoneName: zone.name,
          studentName: state.studentProfile.name,
          studentId: state.studentProfile.studentId,
          items: [...state.cart],
          fulfilmentType,
          paymentMethod,
          subtotal: quote.subtotal,
          discount: quote.discount,
          couponCode: quote.couponApplied,
          platformFee: quote.platformFee,
          deliveryFee: quote.deliveryFee,
          tax: quote.tax,
          total: quote.total,
          status: "confirmed",
          createdAt: nowIso,
          estimatedReadyMins: maxPrep + (fulfilmentType === "pickup" ? 0 : 6),
          pickupToken: token,
          timeline: [
            {
              status: "confirmed",
              timestamp: nowIso,
              note: `Simulated ${paymentMethod.toUpperCase()} payment confirmed (no real charge).`,
              actor: "student",
            },
          ],
        };

        const pointsEarned = Math.max(10, Math.round(quote.total * 0.1));

        set((s) => ({
          orders: [order, ...s.orders],
          activeOrderId: orderId,
          cart: [],
          appliedCouponCode: null,
          menuItems: s.menuItems.map((m) => {
            const ordered = order.items.find((ci) => ci.menuItemId === m.id);
            if (!ordered) return m;
            const nextStock = Math.max(0, m.stock - ordered.quantity);
            return { ...m, stock: nextStock, available: nextStock > 0 ? m.available : false };
          }),
          vendors: s.vendors.map((v) =>
            v.id === primaryVendorId
              ? {
                  ...v,
                  queueCount: v.queueCount + 1,
                  queueLevel:
                    v.queueCount + 1 >= 7 ? "busy" : v.queueCount + 1 >= 4 ? "moderate" : "low",
                }
              : v
          ),
          walletBalance:
            paymentMethod === "wallet" ? s.walletBalance - quote.total : s.walletBalance,
          walletTransactions:
            paymentMethod === "wallet"
              ? [
                  {
                    id: `wt-${Date.now()}`,
                    title: order.vendorName,
                    amount: -quote.total,
                    type: "debit",
                    timestamp: nowIso,
                    note: `SIMULATED order #${orderId}`,
                  },
                  ...s.walletTransactions,
                ]
              : s.walletTransactions,
          studentProfile: {
            ...s.studentProfile,
            loyaltyPoints: s.studentProfile.loyaltyPoints + pointsEarned,
          },
          notifications: [
            {
              id: `notif-${Date.now()}`,
              title: `Order ${orderId} confirmed (DEMO)`,
              message: `${order.vendorName} received your simulated order. +${pointsEarned} loyalty points earned.`,
              category: "order",
              timestamp: nowIso,
              read: false,
              href: "/tracking",
            },
            ...s.notifications,
          ],
        }));

        return order;
      },

      setActiveOrderId: (orderId) => set({ activeOrderId: orderId }),

      advanceOrderStatus: (orderId, explicitNext) => {
        set((state) => {
          const target = state.orders.find((o) => o.id === orderId);
          if (!target) return state;
          const idx = ORDER_PROGRESSION.indexOf(target.status);
          const nextStatus =
            explicitNext ??
            (idx >= 0 && idx < ORDER_PROGRESSION.length - 1
              ? ORDER_PROGRESSION[idx + 1]
              : undefined);
          if (!nextStatus || nextStatus === target.status) return state;

          const nowIso = new Date().toISOString();
          const noteMap: Record<OrderStatus, string> = {
            confirmed: "Order confirmed.",
            accepted: "Vendor accepted order and queued ticket.",
            preparing: "Kitchen is actively preparing items.",
            ready_for_pickup: "Packed & placed on DEMO QR express counter.",
            collected: "Handed off and verified via single-use DEMO QR.",
            cancelled: "Order cancelled in demo.",
            rejected: "Order rejected by vendor in demo.",
          };

          const updatedOrders = state.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status: nextStatus,
                  estimatedReadyMins:
                    nextStatus === "ready_for_pickup" || nextStatus === "collected"
                      ? 0
                      : Math.max(2, o.estimatedReadyMins - 3),
                  timeline: [
                    ...o.timeline,
                    {
                      status: nextStatus,
                      timestamp: nowIso,
                      note: noteMap[nextStatus],
                      actor: "vendor" as const,
                    },
                  ],
                }
              : o
          );

          return {
            orders: updatedOrders,
            notifications: [
              {
                id: `notif-${Date.now()}`,
                title: `Order ${orderId}: ${nextStatus.replaceAll("_", " ")}`,
                message: noteMap[nextStatus],
                category: "order",
                timestamp: nowIso,
                read: false,
                href: "/tracking",
              },
              ...state.notifications,
            ],
          };
        });
      },

      rejectOrder: (orderId) => {
        get().advanceOrderStatus(orderId, "rejected");
      },

      verifyPickupToken: (orderId, token) => {
        const order = get().orders.find((o) => o.id === orderId);
        if (!order) return false;
        if (order.pickupToken.trim().toUpperCase() !== token.trim().toUpperCase()) return false;
        get().advanceOrderStatus(orderId, "collected");
        return true;
      },

      addMenuItem: (item) => {
        set((state) => ({
          menuItems: [
            {
              ...item,
              id: `item-${Date.now()}`,
              rating: 4.5,
            },
            ...state.menuItems,
          ],
        }));
      },

      updateMenuItem: (itemId, patch) => {
        set((state) => ({
          menuItems: state.menuItems.map((m) => (m.id === itemId ? { ...m, ...patch } : m)),
        }));
      },

      deleteMenuItem: (itemId) => {
        set((state) => ({
          menuItems: state.menuItems.filter((m) => m.id !== itemId),
          cart: state.cart.filter((c) => c.menuItemId !== itemId),
        }));
      },

      adjustMenuStock: (itemId, delta) => {
        set((state) => ({
          menuItems: state.menuItems.map((m) => {
            if (m.id !== itemId) return m;
            const stock = Math.max(0, m.stock + delta);
            return { ...m, stock, available: stock > 0 };
          }),
        }));
      },

      createPromotion: (promo) => {
        set((state) => ({
          promotions: [
            { ...promo, id: `promo-${Date.now()}`, redemptions: 0 },
            ...state.promotions,
          ],
        }));
      },

      togglePromotion: (promoId) => {
        set((state) => ({
          promotions: state.promotions.map((p) =>
            p.id === promoId ? { ...p, active: !p.active } : p
          ),
        }));
      },

      deletePromotion: (promoId) => {
        set((state) => ({
          promotions: state.promotions.filter((p) => p.id !== promoId),
        }));
      },

      sendPartnerRequest: (partnerId) => {
        set((state) => {
          const peer = state.partners.find((p) => p.id === partnerId);
          return {
            partners: state.partners.map((p) =>
              p.id === partnerId ? { ...p, requestStatus: "sent" } : p
            ),
            notifications: [
              {
                id: `notif-${Date.now()}`,
                title: `Partner request sent to ${peer?.name ?? "student"}`,
                message: "Waiting for mutual consent confirmation (DEMO).",
                category: "matching",
                timestamp: new Date().toISOString(),
                read: false,
                href: "/matching",
              },
              ...state.notifications,
            ],
          };
        });
      },

      respondPartnerRequest: (partnerId, accept) => {
        set((state) => {
          const peer = state.partners.find((p) => p.id === partnerId);
          return {
            partners: state.partners.map((p) =>
              p.id === partnerId ? { ...p, requestStatus: accept ? "matched" : "declined" } : p
            ),
            notifications: accept
              ? [
                  {
                    id: `notif-${Date.now()}`,
                    title: `Mutual Match with ${peer?.name ?? "student"}!`,
                    message:
                      "You can now coordinate a shared group order. Phone numbers remain private.",
                    category: "matching",
                    timestamp: new Date().toISOString(),
                    read: false,
                    href: "/group-order",
                  },
                  ...state.notifications,
                ]
              : state.notifications,
          };
        });
      },

      sendPartnerMessage: (partnerId, text) => {
        if (!text.trim()) return;
        set((state) => ({
          partners: state.partners.map((p) =>
            p.id === partnerId
              ? {
                  ...p,
                  chatPreview: [
                    ...p.chatPreview,
                    { sender: "you", text: text.trim(), time: "Just now" },
                  ],
                }
              : p
          ),
        }));
      },

      blockPartner: (partnerId) => {
        set((state) => ({
          partners: state.partners.map((p) =>
            p.id === partnerId ? { ...p, requestStatus: "blocked" } : p
          ),
        }));
      },

      reportPartner: (partnerId, reason) => {
        set((state) => {
          const peer = state.partners.find((p) => p.id === partnerId);
          return {
            partners: state.partners.map((p) =>
              p.id === partnerId ? { ...p, requestStatus: "blocked" } : p
            ),
            reports: [
              {
                id: `rep-${Date.now()}`,
                reporter: state.studentProfile.studentId,
                targetName: peer?.name ?? partnerId,
                reason,
                status: "open",
                timestamp: new Date().toISOString(),
              },
              ...state.reports,
            ],
          };
        });
      },

      createGroupOrder: ({ title, vendorId, deadlineMins }) => {
        const state = get();
        const campus =
          state.campuses.find((c) => c.id === state.selectedCampusId) ?? state.campuses[0]!;
        const zone = campus.zones.find((z) => z.id === state.selectedZoneId) ?? campus.zones[0]!;
        const vendor = state.vendors.find((v) => v.id === vendorId) ?? state.vendors[0]!;
        set({
          groupOrder: {
            id: `grp-${Date.now()}`,
            code: `QUAD-${Math.floor(10 + Math.random() * 89)}`,
            title: title.trim() || `${vendor.name} Split`,
            vendorId: vendor.id,
            vendorName: vendor.name,
            campusId: campus.id,
            zoneId: zone.id,
            zoneName: zone.name,
            status: "waiting",
            deadlineMins,
            sharedDeliveryFee: vendor.type === "approved_external" ? 19 : 10,
            groupDiscountPct: 12,
            participants: [
              {
                id: "gp-leader",
                name: `${state.studentProfile.name.split(" ")[0]} (You)`,
                initials: "AM",
                hostelZone: zone.name,
                isLeader: true,
                status: "adding",
                items: [],
              },
            ],
          },
        });
      },

      addItemToGroupParticipant: (participantId, menuItem) => {
        set((state) => ({
          groupOrder: {
            ...state.groupOrder,
            status: state.groupOrder.status === "waiting" ? "adding" : state.groupOrder.status,
            participants: state.groupOrder.participants.map((p) => {
              if (p.id !== participantId) return p;
              const existing = p.items.find((i) => i.menuItemId === menuItem.id);
              const items = existing
                ? p.items.map((i) =>
                    i.menuItemId === menuItem.id ? { ...i, quantity: i.quantity + 1 } : i
                  )
                : [
                    ...p.items,
                    {
                      menuItemId: menuItem.id,
                      name: menuItem.name,
                      price: menuItem.price,
                      quantity: 1,
                    },
                  ];
              return { ...p, items, status: "ready" };
            }),
          },
        }));
      },

      simulateParticipantJoin: () => {
        const state = get();
        const names = [
          { name: "Diya P.", initials: "DP", zone: "Hostel Pods A–D" },
          { name: "Rohan K.", initials: "RK", zone: "Academic Block C" },
          { name: "Meera S.", initials: "MS", zone: "Knowledge Center Lawn" },
        ];
        const next = names[state.groupOrder.participants.length % names.length]!;
        const vendorItem =
          state.menuItems.find((m) => m.vendorId === state.groupOrder.vendorId && m.available) ??
          state.menuItems[0]!;
        set((s) => ({
          groupOrder: {
            ...s.groupOrder,
            status: "adding",
            participants: [
              ...s.groupOrder.participants,
              {
                id: `gp-sim-${Date.now()}`,
                name: next.name,
                initials: next.initials,
                hostelZone: next.zone,
                status: "ready",
                items: [
                  {
                    menuItemId: vendorItem.id,
                    name: vendorItem.name,
                    price: vendorItem.price,
                    quantity: 1,
                  },
                ],
              },
            ],
          },
          notifications: [
            {
              id: `notif-${Date.now()}`,
              title: `${next.name} joined ${s.groupOrder.title}`,
              message: `Added ${vendorItem.name} to the shared DEMO cart.`,
              category: "group",
              timestamp: new Date().toISOString(),
              read: false,
              href: "/group-order",
            },
            ...s.notifications,
          ],
        }));
      },

      removeGroupParticipant: (participantId) => {
        set((state) => ({
          groupOrder: {
            ...state.groupOrder,
            participants: state.groupOrder.participants.filter(
              (p) => p.id !== participantId || p.isLeader
            ),
          },
        }));
      },

      advanceGroupStatus: () => {
        const flow: GroupOrder["status"][] = ["waiting", "adding", "ready", "confirmed", "placed"];
        set((state) => {
          const idx = flow.indexOf(state.groupOrder.status);
          const next = flow[Math.min(idx + 1, flow.length - 1)]!;
          return { groupOrder: { ...state.groupOrder, status: next } };
        });
      },

      convertGroupOrderToOrder: (paymentMethod) => {
        const state = get();
        const grp = state.groupOrder;
        const consolidated = grp.participants.flatMap((p) => p.items);
        if (consolidated.length === 0) return null;

        const cartItems: CartItem[] = consolidated.map((ci) => {
          const meta = state.menuItems.find((m) => m.id === ci.menuItemId);
          return {
            menuItemId: ci.menuItemId,
            vendorId: grp.vendorId,
            name: ci.name,
            price: ci.price,
            quantity: ci.quantity,
            dietary: meta?.dietary ?? "veg",
            image: meta?.image ?? "/images/dish-chicken-biryani.jpg",
            prepMins: meta?.prepMins ?? 15,
          };
        });

        const subtotal = cartItems.reduce((s, i) => s + i.price * i.quantity, 0);
        const discount = Math.round((subtotal * grp.groupDiscountPct) / 100);
        const tax = Math.round((subtotal - discount) * 0.05);
        const total = subtotal - discount + 4 + grp.sharedDeliveryFee + tax;
        const orderId = `SC-G${100 + state.orders.length}`;
        const nowIso = new Date().toISOString();

        const order: Order = {
          id: orderId,
          vendorId: grp.vendorId,
          vendorName: grp.vendorName,
          campusId: grp.campusId,
          zoneId: grp.zoneId,
          zoneName: grp.zoneName,
          studentName: `${state.studentProfile.name} + ${grp.participants.length - 1} peers`,
          studentId: state.studentProfile.studentId,
          items: cartItems,
          fulfilmentType: "zone_delivery",
          paymentMethod,
          subtotal,
          discount,
          couponCode: `GROUP${grp.groupDiscountPct}`,
          platformFee: 4,
          deliveryFee: grp.sharedDeliveryFee,
          tax,
          total,
          status: "confirmed",
          createdAt: nowIso,
          estimatedReadyMins: 18,
          pickupToken: `DEMO-GRP-${Math.floor(1000 + Math.random() * 8999)}`,
          isGroupOrder: true,
          groupOrderId: grp.id,
          timeline: [
            {
              status: "confirmed",
              timestamp: nowIso,
              note: `Group order (${grp.participants.length} participants) confirmed in DEMO mode.`,
              actor: "student",
            },
          ],
        };

        set((s) => ({
          orders: [order, ...s.orders],
          activeOrderId: orderId,
          groupOrder: {
            ...s.groupOrder,
            status: "placed",
            participants: s.groupOrder.participants.map((p) => ({ ...p, status: "paid_demo" })),
          },
          notifications: [
            {
              id: `notif-${Date.now()}`,
              title: `Group Order ${orderId} placed!`,
              message: `${grp.participants.length} participant carts sent to ${grp.vendorName} (SIMULATED).`,
              category: "group",
              timestamp: nowIso,
              read: false,
              href: "/tracking",
            },
            ...s.notifications,
          ],
        }));

        return order;
      },

      votePoll: (pollId, optionId) => {
        set((state) => ({
          polls: state.polls.map((poll) => {
            if (poll.id !== pollId || poll.userVotedOptionId) return poll;
            return {
              ...poll,
              totalVotes: poll.totalVotes + 1,
              userVotedOptionId: optionId,
              options: poll.options.map((opt) =>
                opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
              ),
            };
          }),
        }));
      },

      addDishSuggestion: (dishName, category, note) => {
        if (!dishName.trim()) return;
        set((state) => ({
          suggestions: [
            {
              id: `sug-${Date.now()}`,
              dishName: dishName.trim(),
              category,
              suggestedBy: `${state.studentProfile.name.split(" ")[0]} (You)`,
              votes: 1,
              upvoted: true,
              note: note.trim() || "Requested via Campus Food Pulse.",
            },
            ...state.suggestions,
          ],
        }));
      },

      upvoteSuggestion: (suggestionId) => {
        set((state) => ({
          suggestions: state.suggestions.map((s) =>
            s.id === suggestionId
              ? { ...s, votes: s.upvoted ? s.votes - 1 : s.votes + 1, upvoted: !s.upvoted }
              : s
          ),
        }));
      },

      requestMealToken: (tokenId) => {
        const campus = get().campuses.find((c) => c.id === get().selectedCampusId);
        if (!campus?.mealExchangeAuthorized) return;
        set((state) => ({
          mealTokens: state.mealTokens.map((t) =>
            t.id === tokenId
              ? { ...t, status: "requested", requestedBy: `${state.studentProfile.name} (DEMO)` }
              : t
          ),
          mealAudit: [
            {
              id: `aud-${Date.now()}`,
              tokenId,
              action: "Transfer Requested (Pending Operator Rule Check)",
              actor: state.studentProfile.name,
              timestamp: new Date().toISOString(),
              policyNote: `Campus ${campus.shortName} pilot authorization enabled (DEMO).`,
            },
            ...state.mealAudit,
          ],
        }));
      },

      approveMealTransfer: (tokenId) => {
        set((state) => ({
          mealTokens: state.mealTokens.map((t) =>
            t.id === tokenId ? { ...t, status: "transferred" } : t
          ),
          mealAudit: [
            {
              id: `aud-${Date.now()}`,
              tokenId,
              action: "Transfer Approved · Single-Use DEMO QR Generated",
              actor: "Mess Policy Simulator",
              timestamp: new Date().toISOString(),
              policyNote: "Simulated entitlement handoff audited.",
            },
            ...state.mealAudit,
          ],
        }));
      },

      listNewMealToken: (mealType, hostelMess, estimatedValue) => {
        set((state) => {
          const id = `MT-${Math.floor(4030 + Math.random() * 900)}`;
          return {
            mealTokens: [
              {
                id,
                mealType,
                dateLabel: "Tomorrow",
                hostelMess,
                ownerName: `${state.studentProfile.name.split(" ")[0]} (You)`,
                status: "available",
                qrCodeRef: `DEMO-MESS-${id.slice(3)}`,
                estimatedValue,
              },
              ...state.mealTokens,
            ],
          };
        });
      },

      topUpWallet: (amount) => {
        set((state) => ({
          walletBalance: state.walletBalance + amount,
          walletTransactions: [
            {
              id: `wt-${Date.now()}`,
              title: "Simulated Wallet Top-up",
              amount,
              type: "credit",
              timestamp: new Date().toISOString(),
              note: "DEMO funds added — no real transfer",
            },
            ...state.walletTransactions,
          ],
        }));
      },

      redeemCouponWithPoints: (couponId) => {
        const state = get();
        const coupon = state.coupons.find((c) => c.id === couponId);
        if (!coupon || coupon.redeemed || !coupon.pointsCost) return false;
        if (state.studentProfile.loyaltyPoints < coupon.pointsCost) return false;
        set((s) => ({
          studentProfile: {
            ...s.studentProfile,
            loyaltyPoints: s.studentProfile.loyaltyPoints - coupon.pointsCost!,
          },
          coupons: s.coupons.map((c) => (c.id === couponId ? { ...c, redeemed: true } : c)),
          appliedCouponCode: coupon.code,
        }));
        return true;
      },

      toggleCampusPass: () => {
        set((state) => ({
          studentProfile: {
            ...state.studentProfile,
            campusPassActive: !state.studentProfile.campusPassActive,
          },
        }));
      },

      updateProfilePrivacy: (patch) => {
        set((state) => ({
          studentProfile: { ...state.studentProfile, ...patch },
        }));
      },

      pushNotification: (n) => {
        set((state) => ({
          notifications: [
            {
              ...n,
              id: `notif-${Date.now()}`,
              timestamp: new Date().toISOString(),
              read: false,
            },
            ...state.notifications,
          ],
        }));
      },

      markNotificationRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        }));
      },

      markAllNotificationsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        }));
      },

      clearNotifications: () => set({ notifications: [] }),

      sendAssistantPrompt: (prompt) => {
        const state = get();
        const campus =
          state.campuses.find((c) => c.id === state.selectedCampusId) ?? state.campuses[0]!;
        const zone = campus.zones.find((z) => z.id === state.selectedZoneId) ?? campus.zones[0]!;
        const userMsg: AssistantMessage = {
          id: `msg-u-${Date.now()}`,
          sender: "user",
          text: prompt,
          timestamp: new Date().toISOString(),
        };
        const result = runDemoAssistant({
          prompt,
          campus,
          zoneName: zone.name,
          vendors: state.vendors,
          menuItems: state.menuItems,
        });
        const assistantMsg: AssistantMessage = {
          id: `msg-a-${Date.now() + 1}`,
          sender: "assistant",
          timestamp: new Date().toISOString(),
          ...result,
        };
        set((s) => ({
          assistantMessages: [...s.assistantMessages, userMsg, assistantMsg],
        }));
      },

      executeMcpTool: (toolName, params) => {
        const state = get();
        const campus =
          state.campuses.find((c) => c.id === state.selectedCampusId) ?? state.campuses[0]!;
        const def = MCP_TOOLS.find((t) => t.name === toolName);
        const requestPayload = params ?? def?.defaultParams ?? {};
        const eligibleVendors = getEligibleVendors(state.vendors, campus);
        const latencyMs = Math.floor(38 + Math.random() * 68);
        let responsePayload: Record<string, unknown> = {};

        switch (toolName) {
          case "search_restaurants":
            responsePayload = {
              mode: "SIMULATED",
              campusMode: campus.operatingMode,
              eligibleCount: eligibleVendors.length,
              vendors: eligibleVendors.map((v) => ({
                id: v.id,
                name: v.name,
                prepMins: v.avgPrepMins,
                type: v.type,
              })),
            };
            break;
          case "get_live_menu": {
            const vendor = eligibleVendors[0] ?? state.vendors[0]!;
            const items = state.menuItems.filter((m) => m.vendorId === vendor.id);
            responsePayload = {
              mode: "SIMULATED",
              vendor: vendor.name,
              items: items.map((i) => ({ id: i.id, name: i.name, price: i.price, stock: i.stock })),
            };
            break;
          }
          case "check_item_availability": {
            const item = state.menuItems[0]!;
            responsePayload = {
              mode: "SIMULATED",
              item: item.name,
              available: item.available,
              stock: item.stock,
            };
            break;
          }
          case "estimate_preparation_time":
            responsePayload = {
              mode: "SIMULATED",
              queueEstimates: eligibleVendors
                .map((v) => ({
                  vendor: v.name,
                  queueCount: v.queueCount,
                  avgPrepMins: v.avgPrepMins,
                }))
                .sort((a, b) => a.avgPrepMins - b.avgPrepMins),
            };
            break;
          case "find_food_partners":
            responsePayload = {
              mode: "SIMULATED",
              privacyGuarantee: "phone_hidden",
              candidates: state.partners
                .filter((p) => p.requestStatus !== "blocked")
                .map((p) => ({
                  id: p.id,
                  name: p.name,
                  cuisines: p.preferredCuisines,
                  status: p.requestStatus,
                })),
            };
            break;
          case "create_group_order":
            responsePayload = {
              mode: "SIMULATED",
              groupCode: state.groupOrder.code,
              participants: state.groupOrder.participants.length,
              status: state.groupOrder.status,
            };
            break;
          case "calculate_checkout": {
            const coupon = state.coupons.find((c) => c.code === state.appliedCouponCode);
            responsePayload = {
              mode: "SIMULATED",
              ...calculateCheckoutQuote(
                state.cart,
                "pickup",
                eligibleVendors[0]?.type,
                campus.operatingMode,
                coupon
              ),
            };
            break;
          }
          case "create_demo_order":
            responsePayload = {
              mode: "SIMULATED",
              idempotent: true,
              warning: "No real payment charged. Use /checkout for interactive order creation.",
              activeOrders: state.orders.length,
            };
            break;
          case "get_order_status": {
            const active =
              state.orders.find((o) => o.id === state.activeOrderId) ?? state.orders[0];
            responsePayload = {
              mode: "SIMULATED",
              orderId: active?.id,
              status: active?.status,
              estimatedReadyMins: active?.estimatedReadyMins,
            };
            break;
          }
          case "verify_demo_pickup": {
            const active =
              state.orders.find((o) => o.id === state.activeOrderId) ?? state.orders[0];
            responsePayload = {
              mode: "SIMULATED",
              tokenLabel: "DEMO-SINGLE-USE",
              pickupToken: active?.pickupToken,
              valid: Boolean(active),
            };
            break;
          }
          default:
            responsePayload = {
              mode: "SIMULATED",
              message: "Tool executed against local demo adapter.",
            };
        }

        const log: McpToolExecutionLog = {
          id: `mcp-${Date.now()}`,
          toolName,
          service: def?.service ?? "Local Demo Adapter",
          status: "success",
          latencyMs,
          timestamp: new Date().toISOString(),
          requestPayload,
          responsePayload,
        };

        set((s) => ({ mcpLogs: [log, ...s.mcpLogs.slice(0, 19)] }));
        return log;
      },

      startDemoScenario: (scenarioId) => {
        const scenario = DEMO_SCENARIOS.find((s) => s.id === scenarioId);
        if (!scenario) return;
        set({
          activeDemoScenarioId: scenarioId,
          activeDemoStepIndex: 0,
          activeRole: scenario.role,
        });
      },

      setDemoStep: (index) => {
        const state = get();
        const scenario = DEMO_SCENARIOS.find((s) => s.id === state.activeDemoScenarioId);
        if (!scenario) return;
        const clamped = Math.max(0, Math.min(index, scenario.steps.length - 1));
        set({
          activeDemoStepIndex: clamped,
          activeRole: scenario.steps[clamped]!.role,
        });
      },

      exitDemoScenario: () => set({ activeDemoScenarioId: null, activeDemoStepIndex: 0 }),

      togglePresentationMode: () => set((s) => ({ presentationMode: !s.presentationMode })),

      resetDemoData: () =>
        set((state) => ({
          ...makeInitialData(),
          demoResetVersion: state.demoResetVersion + 1,
        })),
    }),
    {
      name: "swiggy-campus-demo-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        activeRole: state.activeRole,
        selectedCampusId: state.selectedCampusId,
        selectedZoneId: state.selectedZoneId,
        activeVendorId: state.activeVendorId,
        campuses: state.campuses,
        vendors: state.vendors,
        menuItems: state.menuItems,
        studentProfile: state.studentProfile,
        cart: state.cart,
        appliedCouponCode: state.appliedCouponCode,
        orders: state.orders,
        activeOrderId: state.activeOrderId,
        partners: state.partners,
        groupOrder: state.groupOrder,
        coupons: state.coupons,
        walletBalance: state.walletBalance,
        walletTransactions: state.walletTransactions,
        notifications: state.notifications,
        polls: state.polls,
        suggestions: state.suggestions,
        mealTokens: state.mealTokens,
        mealAudit: state.mealAudit,
        promotions: state.promotions,
        reports: state.reports,
        assistantMessages: state.assistantMessages,
      }),
    }
  )
);
