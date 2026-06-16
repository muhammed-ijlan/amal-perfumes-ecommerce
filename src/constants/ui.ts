import type { IconName } from "@/components/ui/Icon";

/** Responsive breakpoints (px). Mirror of the prototype's useViewport thresholds. */
export const BREAKPOINTS = { mobile: 720, tablet: 1080 } as const;

/** Collection (PLP) sort options — labels keyed by sort id. */
export const SORTS = {
  featured: "Featured",
  priceAsc: "Price, Low to High",
  priceDesc: "Price, High to Low",
  alpha: "A – Z",
} as const;
export type SortKey = keyof typeof SORTS;

/** Homepage trust strip under the brand grid. */
export const TRUST_STRIP: ReadonlyArray<{ icon: IconName; label: string }> = [
  { icon: "star", label: "Premium Fragrances" },
  { icon: "heart", label: "Customer Satisfaction" },
  { icon: "shieldCheck", label: "Authentic Brands" },
  { icon: "bag", label: "Authorised Partners" },
];

/** Icons paired (by index) with store.whyChoose labels. */
export const WHY_CHOOSE_ICONS: readonly IconName[] = [
  "star",
  "shieldCheck",
  "truck",
  "heart",
  "bag",
  "chat",
];

/** PDP "Order today → Shipping → Delivery" timeline. */
export const PDP_DELIVERY_STEPS: ReadonlyArray<{ icon: IconName; label: string }> = [
  { icon: "bag", label: "Order Today" },
  { icon: "truck", label: "Shipping" },
  { icon: "shieldCheck", label: "Delivery" },
];

/** PDP reassurance row beneath the buy box. */
export const PDP_REASSURANCE: ReadonlyArray<{ icon: IconName; label: string }> = [
  { icon: "chat", label: "Cash On Delivery" },
  { icon: "shieldCheck", label: "Secure Payments" },
  { icon: "star", label: "Exclusive Blends" },
  { icon: "truck", label: "Pan-India Delivery" },
];

/** Sticky announcement bar copy (full vs. mobile-compact). */
export const ANNOUNCEMENT = {
  full: "100% Genuine & Authentic · Authorised Partners · COD Available · Pan-India Delivery",
  compact: "100% Genuine · COD Available · Pan-India Delivery",
} as const;
