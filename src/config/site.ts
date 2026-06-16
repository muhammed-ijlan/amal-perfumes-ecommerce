/**
 * Site-wide configuration.
 *
 * This storefront is a custom Next.js re-skin of the Amal Perfumes Shopify shop
 * (https://amalperfumes.com) and is intended to deploy on that same domain.
 *
 * Catalogue content is currently served from local **mock data**
 * (`src/data/catalog.ts`) that mirrors the live Shopify catalogue. A Shopify
 * Storefront API connector will replace that source later without touching the
 * UI: every component reads the catalogue only through `src/lib/selectors.ts`,
 * so the data layer is the single integration seam.
 */
export const SITE = {
  name: "Amal Perfumes",
  /** Canonical production domain (same as the existing Shopify store). */
  url: "https://amalperfumes.com",
  /** Flip to "shopify" once the Storefront API connector is wired up. */
  dataSource: "mock" as "mock" | "shopify",
} as const;
