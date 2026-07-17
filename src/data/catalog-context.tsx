"use client";

import { createContext, useContext, type ReactNode } from "react";
import { CATALOG } from "@/data/catalog";
import type { Catalog } from "@/types/catalog";

/**
 * Client-side access to the catalogue assembled on the server (live Shopify
 * commerce data merged with static editorial — see lib/shopify/live-catalog).
 * Defaults to the static seed catalogue so components render sensibly even
 * outside the provider (tests, storybook-style isolation).
 */
const CatalogContext = createContext<Catalog>(CATALOG);

export function CatalogProvider({ catalog, children }: { catalog: Catalog; children: ReactNode }) {
  return <CatalogContext.Provider value={catalog}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): Catalog {
  return useContext(CatalogContext);
}
