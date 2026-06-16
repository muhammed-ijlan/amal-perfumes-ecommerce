/**
 * Indian-rupee price formatting — no decimals, ₹ symbol, Indian digit grouping
 * (₹12,500). Mirrors the brand rule from the design system.
 */
export function formatINR(amount: number): string {
  return "₹" + Number(amount).toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

/** Discount percentage (rounded) for a sale price against its compare-at. */
export function discountPercent(price: number, compareAt: number | null | undefined): number {
  if (!compareAt || compareAt <= price) return 0;
  return Math.round((1 - price / compareAt) * 100);
}

/** True when the product is actively discounted. */
export function isOnSale(price: number, compareAt: number | null | undefined): boolean {
  return Boolean(compareAt && compareAt > price);
}
