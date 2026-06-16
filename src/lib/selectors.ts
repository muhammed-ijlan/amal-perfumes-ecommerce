/**
 * Catalogue access layer. All reads of `CATALOG` go through these pure helpers
 * so pages/components never reach into the raw data shape directly.
 */
import { CATALOG } from "@/data/catalog";
import type { Brand, DiscoverItem, Product } from "@/types/catalog";

/** O(1) handle → product index. */
export const PRODUCTS_BY_HANDLE: ReadonlyMap<string, Product> = new Map(
  CATALOG.products.map((p) => [p.handle, p]),
);

export function getProduct(handle: string): Product | undefined {
  return PRODUCTS_BY_HANDLE.get(handle);
}

/** Resolve a list of handles to products, dropping any that are unknown. */
export function pickByHandles(handles: readonly string[]): Product[] {
  return handles
    .map((handle) => PRODUCTS_BY_HANDLE.get(handle))
    .filter((p): p is Product => p !== undefined);
}

/** Stable sort placing products that have imagery first. */
export function imagedFirst<T extends { img?: string | null }>(list: readonly T[]): T[] {
  return [...list].sort((a, b) => (b.img ? 1 : 0) - (a.img ? 1 : 0));
}

/** Every product handle — used to pre-render the /products routes. */
export const ALL_PRODUCT_HANDLES: readonly string[] = CATALOG.products.map((p) => p.handle);

/** Every brand handle — used to pre-render the /collections routes. */
export const ALL_BRAND_HANDLES: readonly string[] = CATALOG.brands.map((b) => b.handle);

export function getBrandByHandle(handle: string): Brand | undefined {
  return CATALOG.brands.find((b) => b.handle === handle);
}

export function getBrandByName(name: string): Brand | undefined {
  return CATALOG.brands.find((b) => b.name === name);
}

export function productsByBrand(name: string): Product[] {
  return CATALOG.products.filter((p) => p.brand === name);
}

/**
 * Unified discovery lookup: scent families, moods, occasions and notes all
 * resolve through one key namespace (matching the prototype's `discover` index).
 * Note facets are normalised into the DiscoverItem shape on the way out.
 */
export function getDiscoverItem(key: string): DiscoverItem | undefined {
  const direct = [...CATALOG.families, ...CATALOG.moods, ...CATALOG.occasions].find(
    (item) => item.key === key,
  );
  if (direct) return direct;

  const note = CATALOG.noteFilters.find((n) => n.key === key);
  if (note) {
    return {
      key: note.key,
      label: `${note.label} Fragrances`,
      sub: `Compositions built on ${note.label.toLowerCase()}`,
      match: note.match,
      blurb: note.blurb,
    };
  }
  return undefined;
}

/** Every discovery key — used to pre-render the /discover routes. */
export const ALL_DISCOVER_KEYS: readonly string[] = [
  ...CATALOG.families,
  ...CATALOG.moods,
  ...CATALOG.occasions,
  ...CATALOG.noteFilters,
].map((item) => item.key);

/**
 * Products matching a discovery facet's regex over `title + profile`
 * (optionally including the note pyramid, as the homepage note explorer does).
 */
export function productsByMatch(
  matchSource: string,
  options: { includeNotes?: boolean } = {},
): Product[] {
  const re = new RegExp(matchSource, "i");
  return CATALOG.products.filter((p) => {
    const notes = options.includeNotes ? " " + JSON.stringify(p.notes ?? "") : "";
    return re.test(`${p.title} ${p.profile ?? ""}${notes}`);
  });
}

/** Predictive search over the captured catalogue (title + brand). */
export function searchProducts(query: string, limit = 5): Product[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return CATALOG.products
    .filter((p) => `${p.title} ${p.brand}`.toLowerCase().includes(q))
    .slice(0, limit);
}
