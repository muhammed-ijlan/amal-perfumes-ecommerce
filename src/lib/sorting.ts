import type { Product } from "@/types/catalog";
import { SORTS, type SortKey } from "@/constants/ui";

/** Comparator for each sort option. `featured` preserves catalogue order. */
export const SORT_COMPARATORS: Record<SortKey, (a: Product, b: Product) => number> = {
  featured: () => 0,
  priceAsc: (a, b) => a.price - b.price,
  priceDesc: (a, b) => b.price - a.price,
  alpha: (a, b) => a.title.localeCompare(b.title),
};

/** Ordered [key, label] pairs for rendering the sort <select>. */
export const SORT_OPTIONS: ReadonlyArray<{ key: SortKey; label: string }> = (
  Object.keys(SORTS) as SortKey[]
).map((key) => ({ key, label: SORTS[key] }));

export function sortProducts(list: readonly Product[], key: SortKey): Product[] {
  return [...list].sort(SORT_COMPARATORS[key]);
}
