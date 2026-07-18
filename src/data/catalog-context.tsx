"use client";

import { createContext, useContext, type ReactNode } from "react";
import { SITE_CONTENT } from "@/data/site-content";
import type { Catalog } from "@/types/catalog";

/**
 * Client-side access to the catalogue assembled on the server (live Shopify
 * commerce data + editorial content — see lib/shopify/live-catalog). Default
 * context value has empty products/brands (matches the real "API unreachable"
 * shape) so components render sensibly even outside the provider.
 */
const DEFAULT_CATALOG: Catalog = { ...SITE_CONTENT, products: [], brands: [] };
const CatalogContext = createContext<Catalog>(DEFAULT_CATALOG);

export function CatalogProvider({ catalog, children }: { catalog: Catalog; children: ReactNode }) {
  return <CatalogContext.Provider value={catalog}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): Catalog {
  return useContext(CatalogContext);
}
