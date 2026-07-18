/**
 * Catalogue access layer — pure helpers over an explicit `Catalog` so the same
 * functions serve both server code (live catalog via `getLiveCatalog()`) and
 * client components (via `useCatalog()`). Pages/components never reach into
 * the raw data shape directly.
 */
import { SITE_CONTENT } from "@/data/site-content";
import type { Brand, Catalog, DiscoverItem, Product } from "@/types/catalog";

export function getProduct(catalog: Catalog, handle: string): Product | undefined {
  return catalog.products.find((p) => p.handle === handle);
}

/** Resolve a list of handles to products, dropping any that are unknown. */
export function pickByHandles(catalog: Catalog, handles: readonly string[]): Product[] {
  return handles
    .map((handle) => getProduct(catalog, handle))
    .filter((p): p is Product => p !== undefined);
}

/** Stable sort placing products that have imagery first. */
export function imagedFirst<T extends { img?: string | null }>(list: readonly T[]): T[] {
  return [...list].sort((a, b) => (b.img ? 1 : 0) - (a.img ? 1 : 0));
}

export function getBrandByHandle(catalog: Catalog, handle: string): Brand | undefined {
  return catalog.brands.find((b) => b.handle === handle);
}

export function getBrandByName(catalog: Catalog, name: string): Brand | undefined {
  return catalog.brands.find((b) => b.name === name);
}

export function productsByBrand(catalog: Catalog, name: string): Product[] {
  return catalog.products.filter((p) => p.brand === name);
}

/**
 * Unified discovery lookup: scent families, moods, occasions and notes all
 * resolve through one key namespace (matching the prototype's `discover` index).
 * Note facets are normalised into the DiscoverItem shape on the way out.
 */
export function getDiscoverItem(catalog: Catalog, key: string): DiscoverItem | undefined {
  const direct = [...catalog.families, ...catalog.moods, ...catalog.occasions].find(
    (item) => item.key === key,
  );
  if (direct) return direct;

  const note = catalog.noteFilters.find((n) => n.key === key);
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

/** Every discovery key — used to pre-render the /discover routes. Editorial
 *  content (families/moods/occasions/notes), so this is genuinely static —
 *  not a stand-in for something Shopify could supply. */
export const ALL_DISCOVER_KEYS: readonly string[] = [
  ...SITE_CONTENT.families,
  ...SITE_CONTENT.moods,
  ...SITE_CONTENT.occasions,
  ...SITE_CONTENT.noteFilters,
].map((item) => item.key);

/**
 * Products matching a discovery facet's regex over `title + profile`
 * (optionally including the note pyramid, as the homepage note explorer does).
 */
export function productsByMatch(
  catalog: Catalog,
  matchSource: string,
  options: { includeNotes?: boolean } = {},
): Product[] {
  const re = new RegExp(matchSource, "i");
  return catalog.products.filter((p) => {
    const notes = options.includeNotes ? " " + JSON.stringify(p.notes ?? "") : "";
    return re.test(`${p.title} ${p.profile ?? ""}${notes}`);
  });
}

/** Predictive search over the catalogue (title + brand). */
export function searchProducts(catalog: Catalog, query: string, limit = 5): Product[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return catalog.products
    .filter((p) => `${p.title} ${p.brand}`.toLowerCase().includes(q))
    .slice(0, limit);
}
