import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { CATALOG } from "@/data/catalog";
import type { Brand, Catalog, Product } from "@/types/catalog";
import { shopifyClient } from "./client";
import { COLLECTIONS_QUERY, PRODUCTS_BY_SORT_QUERY, PRODUCTS_QUERY, SHOP_INFO_QUERY } from "./queries";
import type {
  ProductSortKey,
  ShopifyCollectionNode,
  ShopifyCollectionsResponse,
  ShopifyProductNode,
  ShopifyProductsBySortResponse,
  ShopifyProductsResponse,
  ShopifyShopInfoResponse,
} from "./types";

/**
 * Live catalogue assembly.
 *
 * Commerce truth (products, prices, stock, imagery, brand collections) comes
 * from the Storefront API; editorial content (families, moods, notes, layering,
 * brand stories, FAQ, store info, homepage curation) stays in the static
 * CATALOG — Shopify has no equivalent of it. Static products also act as an
 * enrichment layer: a live product with the same handle inherits its notes,
 * profile, specs and tagline.
 *
 * Brand note: this store's products carry the shop's own name in `vendor`; the
 * real fragrance house is the brand *collection* the product belongs to. New
 * brand collections created in Shopify must also be added to the static
 * `CATALOG.brands` list to appear on the Brands page (deliberate curation — it
 * keeps utility collections like "frontpage" from showing up as houses).
 */

const PAGE_SIZE = 100;
const MAX_PAGES = 10;
const REVALIDATE_SECONDS = 300;

async function fetchProductsPage(after: string | null): Promise<ShopifyProductsResponse> {
  const { data, errors } = await shopifyClient.request<ShopifyProductsResponse>(PRODUCTS_QUERY, {
    variables: { first: PAGE_SIZE, after },
  });
  if (!data) throw new Error(`Storefront products query failed: ${JSON.stringify(errors)}`);
  return data;
}

async function fetchAllProducts(): Promise<ShopifyProductNode[]> {
  const nodes: ShopifyProductNode[] = [];
  let after: string | null = null;

  for (let page = 0; page < MAX_PAGES; page++) {
    const { products } = await fetchProductsPage(after);
    nodes.push(...products.edges.map((edge) => edge.node));
    if (!products.pageInfo.hasNextPage) break;
    after = products.pageInfo.endCursor;
  }
  return nodes;
}

async function fetchCollections(): Promise<ShopifyCollectionNode[]> {
  const { data, errors } = await shopifyClient.request<ShopifyCollectionsResponse>(
    COLLECTIONS_QUERY,
    { variables: { first: 50 } },
  );
  if (!data) throw new Error(`Storefront collections query failed: ${JSON.stringify(errors)}`);
  return data.collections.edges.map((edge) => edge.node);
}

async function fetchShop(): Promise<ShopifyShopInfoResponse["shop"]> {
  const { data, errors } = await shopifyClient.request<ShopifyShopInfoResponse>(SHOP_INFO_QUERY);
  if (!data) throw new Error(`Storefront shop query failed: ${JSON.stringify(errors)}`);
  return data.shop;
}

function toProduct(
  node: ShopifyProductNode,
  brandByCollectionHandle: ReadonlyMap<string, Brand>,
  staticByHandle: ReadonlyMap<string, Product>,
): Product {
  const staticProduct = staticByHandle.get(node.handle);

  const brand =
    node.collections.edges
      .map((edge) => brandByCollectionHandle.get(edge.node.handle))
      .find((b): b is Brand => Boolean(b))?.name ??
    staticProduct?.brand ??
    node.vendor;

  const price = Number(node.priceRange.minVariantPrice.amount);
  const compareAtRaw = node.compareAtPriceRange?.maxVariantPrice.amount;
  const compareAt = compareAtRaw && Number(compareAtRaw) > price ? Number(compareAtRaw) : null;

  const liveImages = node.images.edges.map((edge) => edge.node.url);
  const img = node.featuredImage?.url ?? liveImages[0] ?? staticProduct?.img ?? null;
  const imgAlt = liveImages.find((url) => url !== img) ?? staticProduct?.imgAlt;
  const gallery = liveImages.length > 1 ? liveImages : staticProduct?.gallery;

  return {
    handle: node.handle,
    title: node.title,
    brand,
    price,
    compareAt,
    soldOut: !node.availableForSale,
    img,
    imgAlt,
    gallery,
    // API-first content: the store's own description and tags win; the seed
    // only fills gaps. Notes/specs/tagline stay app editorial — the Storefront
    // API has no source for them (they'd need metafields).
    tagline: staticProduct?.tagline,
    tags: node.tags.length ? node.tags.slice(0, 4) : staticProduct?.tags,
    profile: (node.description || undefined) ?? staticProduct?.profile,
    specs: staticProduct?.specs,
    notes: staticProduct?.notes,
    whenToWear: staticProduct?.whenToWear,
  };
}

/** Curated brand list + collection→brand lookup, shared by the full catalogue
 *  assembly and the lighter homepage-rail fetch below. Live collection imagery
 *  wins; the display name stays the static one (live collection titles are
 *  utilitarian — "Lattafa Collection" — and using them would split a house
 *  whenever a product misses its collection and falls back to the static
 *  brand string). */
async function getBrandLookup(): Promise<{
  brands: Brand[];
  brandByCollectionHandle: ReadonlyMap<string, Brand>;
}> {
  const collectionNodes = await fetchCollections();
  const liveCollectionsByHandle = new Map(collectionNodes.map((c) => [c.handle, c]));

  const brands: Brand[] = CATALOG.brands.map((staticBrand) => {
    const live = liveCollectionsByHandle.get(staticBrand.handle);
    return {
      handle: staticBrand.handle,
      name: staticBrand.name,
      logo: live?.image?.url ?? staticBrand.logo,
    };
  });
  return { brands, brandByCollectionHandle: new Map(brands.map((b) => [b.handle, b])) };
}

async function assembleLiveCatalog(): Promise<Catalog> {
  const [productNodes, { brands, brandByCollectionHandle }, shop] = await Promise.all([
    fetchAllProducts(),
    getBrandLookup(),
    fetchShop(),
  ]);

  // Store identity and policy links from the API; static seed fills anything
  // the merchant hasn't configured (brand logo, individual policies) plus the
  // fields the API has no source for (address, WhatsApp, Instagram, ...).
  const livePolicyUrl: Record<string, string | undefined> = {
    "Privacy Policy": shop.privacyPolicy?.url,
    "Terms & Conditions": shop.termsOfService?.url,
    "Refund & Return Policy": shop.refundPolicy?.url,
    "Shipping Policy": shop.shippingPolicy?.url,
  };
  const store: Catalog["store"] = {
    ...CATALOG.store,
    name: shop.name || CATALOG.store.name,
    logo: shop.brand?.logo?.image?.url ?? CATALOG.store.logo,
    policies: CATALOG.store.policies.map((policy) => {
      const url = livePolicyUrl[policy.label];
      return url ? { ...policy, url } : policy;
    }),
  };

  const staticByHandle = new Map(CATALOG.products.map((p) => [p.handle, p]));
  const products = productNodes.map((node) =>
    toProduct(node, brandByCollectionHandle, staticByHandle),
  );

  // Preserve the curated static ordering ("Featured" sort) for known handles;
  // products new to the store append after, in the API's alphabetical order.
  const staticOrder = new Map(CATALOG.products.map((p, i) => [p.handle, i]));
  products.sort(
    (a, b) =>
      (staticOrder.get(a.handle) ?? Number.MAX_SAFE_INTEGER) -
      (staticOrder.get(b.handle) ?? Number.MAX_SAFE_INTEGER),
  );

  return { ...CATALOG, store, brands, products };
}

const cachedAssemble = unstable_cache(assembleLiveCatalog, ["shopify-live-catalog"], {
  revalidate: REVALIDATE_SECONDS,
  tags: ["shopify-catalog"],
});

/**
 * The app's catalogue, with live Shopify commerce data. Cached for
 * REVALIDATE_SECONDS across requests and deduped within a request; falls back
 * to the static seed catalogue if the Storefront API is unreachable, so the
 * site always renders.
 */
export const getLiveCatalog = cache(async (): Promise<Catalog> => {
  try {
    return await cachedAssemble();
  } catch (error) {
    console.error("[shopify] live catalog unavailable, serving static fallback:", error);
    return CATALOG;
  }
});

interface HomeRailSpec {
  sortKey: ProductSortKey;
  reverse: boolean;
  first: number;
}

async function fetchRail({ sortKey, reverse, first }: HomeRailSpec): Promise<Product[]> {
  const [{ data, errors }, { brandByCollectionHandle }] = await Promise.all([
    shopifyClient.request<ShopifyProductsBySortResponse>(PRODUCTS_BY_SORT_QUERY, {
      variables: { first, sortKey, reverse },
    }),
    getBrandLookup(),
  ]);
  if (!data) throw new Error(`Storefront products-by-sort query failed: ${JSON.stringify(errors)}`);

  const staticByHandle = new Map(CATALOG.products.map((p) => [p.handle, p]));
  return data.products.edges.map((edge) => toProduct(edge.node, brandByCollectionHandle, staticByHandle));
}

const cachedRail = unstable_cache(fetchRail, ["shopify-home-rail"], {
  revalidate: REVALIDATE_SECONDS,
  tags: ["shopify-catalog"],
});

/**
 * Homepage rail picks driven by real, live Shopify sort signals instead of a
 * curated handle list — "Best Sellers" is Shopify's actual sales-ranked sort,
 * "Trending" is newest-added, "Exclusive" is highest-priced. Falls back to
 * the equivalent static curation (see src/data/catalog.ts `sections`) if the
 * Storefront API is unreachable.
 */
export const getHomeRail = cache(async (spec: HomeRailSpec, fallbackHandles: readonly string[]) => {
  try {
    return await cachedRail(spec);
  } catch (error) {
    console.error("[shopify] home rail unavailable, serving static fallback:", error);
    const staticByHandle: ReadonlyMap<string, Product> = new Map(
      CATALOG.products.map((p) => [p.handle, p]),
    );
    return fallbackHandles
      .map((handle) => staticByHandle.get(handle))
      .filter((p): p is Product => p !== undefined);
  }
});
