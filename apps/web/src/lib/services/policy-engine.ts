import type {
  Campus,
  CampusOperatingMode,
  CartItem,
  CouponOffer,
  FulfilmentType,
  Vendor,
} from "@/types/campus";

export interface ModeMetadata {
  mode: CampusOperatingMode;
  label: string;
  shortLabel: string;
  summary: string;
  allowedVendorTypes: string[];
  allowedFulfilment: FulfilmentType[];
  policyRule: string;
}

export const CAMPUS_MODE_INFO: Record<CampusOperatingMode, ModeMetadata> = {
  closed: {
    mode: "closed",
    label: "Closed Campus",
    shortLabel: "Closed",
    summary:
      "Only college-approved internal canteens and campus kiosks are discoverable and orderable.",
    allowedVendorTypes: ["internal_canteen", "campus_kiosk"],
    allowedFulfilment: ["pickup", "zone_delivery"],
    policyRule: "External restaurants are blocked by campus policy.",
  },
  restricted: {
    mode: "restricted",
    label: "Restricted Campus",
    shortLabel: "Restricted",
    summary:
      "Internal vendors serve campus zones; approved external restaurants may fulfil exclusively to designated gates or pickup zones.",
    allowedVendorTypes: ["internal_canteen", "campus_kiosk", "approved_external"],
    allowedFulfilment: ["pickup", "zone_delivery"],
    policyRule: "External fulfilment is restricted to approved campus gates/zones.",
  },
  open: {
    mode: "open",
    label: "Open Campus",
    shortLabel: "Open",
    summary:
      "Internal canteens, kiosks, and permitted external delivery partners can operate across campus zones.",
    allowedVendorTypes: ["internal_canteen", "campus_kiosk", "approved_external"],
    allowedFulfilment: ["pickup", "zone_delivery", "external_delivery"],
    policyRule: "Permitted external delivery workflows are enabled.",
  },
};

export function isVendorEligible(vendor: Vendor, campus: Campus): boolean {
  if (vendor.approvalStatus !== "approved") return false;
  if (!vendor.campusIds.includes(campus.id)) return false;
  if (campus.operatingMode === "closed") {
    return vendor.type !== "approved_external";
  }
  return true;
}

export function getVendorEligibilityReason(vendor: Vendor, campus: Campus): string {
  if (vendor.approvalStatus === "pending") {
    return "Pending college administrator approval.";
  }
  if (vendor.approvalStatus === "suspended") {
    return "Temporarily suspended by campus administration.";
  }
  if (!vendor.campusIds.includes(campus.id)) {
    return `Not onboarded for ${campus.shortName}.`;
  }
  if (campus.operatingMode === "closed" && vendor.type === "approved_external") {
    return `Hidden in Closed Campus mode — only approved internal vendors are allowed at ${campus.shortName}.`;
  }
  if (campus.operatingMode === "restricted" && vendor.type === "approved_external") {
    return "Approved external partner — gate or pickup-zone handoff only.";
  }
  if (campus.operatingMode === "open" && vendor.type === "approved_external") {
    return "Approved external partner — full permitted delivery available.";
  }
  return "Approved internal campus vendor.";
}

export function getEligibleVendors(vendors: Vendor[], campus: Campus): Vendor[] {
  return vendors.filter((v) => isVendorEligible(v, campus));
}

export function getAllowedFulfilmentOptions(
  campus: Campus,
  vendor?: Vendor
): { type: FulfilmentType; label: string; description: string; fee: number }[] {
  const options: { type: FulfilmentType; label: string; description: string; fee: number }[] = [
    {
      type: "pickup",
      label: "Express Counter Pickup",
      description: "Skip the queue with your DEMO QR pickup pass.",
      fee: 0,
    },
  ];

  if (vendor?.supportsZoneDelivery || vendor?.type === "approved_external") {
    options.push({
      type: "zone_delivery",
      label:
        vendor?.type === "approved_external" && campus.operatingMode === "restricted"
          ? "Designated Gate Drop"
          : "Campus Zone Runner",
      description:
        vendor?.type === "approved_external" && campus.operatingMode === "restricted"
          ? "Policy-approved external handoff at designated campus gate."
          : "Delivered to your hostel or academic block pickup point.",
      fee: vendor?.type === "approved_external" ? 19 : 10,
    });
  }

  if (campus.operatingMode === "open" && vendor?.type === "approved_external") {
    options.push({
      type: "external_delivery",
      label: "Direct Hostel Delivery",
      description: "Permitted in Open Campus mode with external delivery partners.",
      fee: 29,
    });
  }

  return options;
}

export interface CheckoutQuote {
  subtotal: number;
  discount: number;
  platformFee: number;
  deliveryFee: number;
  tax: number;
  total: number;
  couponApplied?: string;
}

export function calculateCheckoutQuote(
  items: CartItem[],
  fulfilmentType: FulfilmentType,
  vendorType: Vendor["type"] | undefined,
  campusMode: CampusOperatingMode,
  coupon?: CouponOffer
): CheckoutQuote {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  if (subtotal === 0) {
    return { subtotal: 0, discount: 0, platformFee: 0, deliveryFee: 0, tax: 0, total: 0 };
  }

  let discount = 0;
  let couponApplied: string | undefined;
  if (coupon && subtotal >= coupon.minOrder) {
    if (coupon.discountType === "flat") {
      discount = Math.min(coupon.value, subtotal);
    } else {
      discount = Math.round((subtotal * coupon.value) / 100);
    }
    couponApplied = coupon.code;
  }

  const platformFee = 4;
  let deliveryFee = 0;
  if (fulfilmentType === "zone_delivery") {
    deliveryFee = vendorType === "approved_external" ? 19 : 10;
  } else if (fulfilmentType === "external_delivery" && campusMode === "open") {
    deliveryFee = 29;
  }

  const taxableAmount = Math.max(0, subtotal - discount);
  const tax = Math.round(taxableAmount * 0.05);
  const total = Math.max(0, taxableAmount + platformFee + deliveryFee + tax);

  return { subtotal, discount, platformFee, deliveryFee, tax, total, couponApplied };
}
