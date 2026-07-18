import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { SITE_CONTENT } from "@/data/site-content";
import type { Brand, Catalog, Product } from "@/types/catalog";
import { shopifyClient } from "./client";
import { COLLECTIONS_QUERY, PRODUCTS_BY_SORT_QUERY, PRODUCTS_QUERY, SHOP_INFO_QUERY } from "./queries";
import { parseFragranceNotes, parseFragranceProfile, parseWhenToWear } from "./metafield-parsers";
import type {
  ProductSortKey,
  ShopifyCollectionNode,
  ShopifyCollectionsResponse,
  ShopifyMetafield,
  ShopifyProductNode,
  ShopifyProductsBySortResponse,
  ShopifyProductsResponse,
  ShopifyShopInfoResponse,
} from "./types";

/**
 * Live catalogue assembly.
 *
 * Products, brands (every product collection in the store), stock, imagery,
 * fragrance notes/profile/tagline/wear-guidance (via this store's own
 * `custom.*` product metafields), shop identity and policy links all come
 * from the Storefront API — nothing static is merged into them, and a fetch
 * failure returns an *empty* commerce catalogue rather than substituting
 * stale/fake data.
 *
 * The remaining static fields (store address/WhatsApp/Instagram,
 * moods/families/occasions, layering guide, brand stories, FAQ, homepage
 * banners) have no Storefront API source at all — no metafield covers them
 * either — they're genuine editorial content, not mock data standing in for
 * something Shopify could supply.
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

function toProduct(node: ShopifyProductNode, brandByCollectionHandle: ReadonlyMap<string, Brand>): Product {
  // Product's own house = the brand collection it belongs to. `vendor` is a
  // live field too (just usually equal to the shop's own name for this
  // store's data entry) and is the last-resort fallback if a product
  // somehow isn't filed under any collection.
  const brand =
    node.collections.edges
      .map((edge) => brandByCollectionHandle.get(edge.node.handle))
      .find((b): b is Brand => Boolean(b))?.name ?? node.vendor;

  const price = Number(node.priceRange.minVariantPrice.amount);
  const compareAtRaw = node.compareAtPriceRange?.maxVariantPrice.amount;
  const compareAt = compareAtRaw && Number(compareAtRaw) > price ? Number(compareAtRaw) : null;

  const liveImages = node.images.edges.map((edge) => edge.node.url);
  const img = node.featuredImage?.url ?? liveImages[0] ?? null;
  const imgAlt = liveImages.find((url) => url !== img);
  const gallery = liveImages.length > 1 ? liveImages : undefined;

  const mf = new Map(
    node.metafields.filter((m): m is ShopifyMetafield => m !== null).map((m) => [m.key, m]),
  );
  const text = (key: string) => mf.get(key)?.value;
  const image = (key: string) => mf.get(key)?.reference?.image.url;

  return {
    handle: node.handle,
    title: node.title,
    brand,
    variantId: node.variants.edges[0]?.node.id,
    price,
    compareAt,
    soldOut: !node.availableForSale,
    img,
    imgAlt,
    gallery,
    tags: node.tags.slice(0, 4),
    // "Short Description" is this store's curated 1–2 sentence pitch — a
    // better fit than the full `description` field for the PDP's fragrance
    // profile paragraph. Falls back to the full description, then nothing.
    profile: text("short_description") || node.description || undefined,
    tagline: text("emotional_hook"),
    specs: parseFragranceProfile(text("fragrance_profile")),
    notes: parseFragranceNotes(text("fragrance_notes")),
    whenToWear: parseWhenToWear(text("when_to_wear")),
    bannerDesktop: image("dynamic_collection_banner_desktop"),
    bannerMobile: image("dynamic_collection_banner_mobile"),
  };
}

/** Every product collection in the store, treated as a brand — no static
 *  handle list. Collection title is whitespace-normalised only (fixes real
 *  data-entry typos like double spaces); never renamed or overridden. */
async function getBrandLookup(): Promise<{
  brands: Brand[];
  brandByCollectionHandle: ReadonlyMap<string, Brand>;
}> {
  const collectionNodes = await fetchCollections();
  const brands: Brand[] = collectionNodes.map((c) => ({
    handle: c.handle,
    name: c.title.replace(/\s+/g, " ").trim(),
    logo: c.image?.url ?? "",
  }));
  return { brands, brandByCollectionHandle: new Map(brands.map((b) => [b.handle, b])) };
}

async function assembleLiveCatalog(): Promise<Catalog> {
  const [productNodes, { brands, brandByCollectionHandle }, shop] = await Promise.all([
    fetchAllProducts(),
    getBrandLookup(),
    fetchShop(),
  ]);

  // Store identity and policy links from the API; static content fills only
  // the fields the API has no source for (address, WhatsApp, Instagram, ...).
  const livePolicyUrl: Record<string, string | undefined> = {
    "Privacy Policy": shop.privacyPolicy?.url,
    "Terms & Conditions": shop.termsOfService?.url,
    "Refund & Return Policy": shop.refundPolicy?.url,
    "Shipping Policy": shop.shippingPolicy?.url,
  };
  const store: Catalog["store"] = {
    ...SITE_CONTENT.store,
    name: shop.name || SITE_CONTENT.store.name,
    logo: shop.brand?.logo?.image?.url ?? SITE_CONTENT.store.logo,
    policies: SITE_CONTENT.store.policies.map((policy) => {
      const url = livePolicyUrl[policy.label];
      return url ? { ...policy, url } : policy;
    }),
  };

  const products = productNodes
    .map((node) => toProduct(node, brandByCollectionHandle))
    .sort((a, b) => a.title.localeCompare(b.title));

  return { ...SITE_CONTENT, store, brands, products };
}

const cachedAssemble = unstable_cache(assembleLiveCatalog, ["shopify-live-catalog"], {
  revalidate: REVALIDATE_SECONDS,
  tags: ["shopify-catalog"],
});

/** Editorial-only catalogue — every commerce field empty. Used only if the
 *  Storefront API is genuinely unreachable, so the site still renders (nav,
 *  footer, FAQ, editorial sections) without ever showing fabricated
 *  products/brands. */
const EMPTY_COMMERCE_CATALOG: Catalog = { ...SITE_CONTENT, products: [], brands: [] };

/**
 * The app's catalogue — products, brands, shop identity and policies are 100%
 * live Storefront API data, cached for REVALIDATE_SECONDS and deduped within
 * a request. On failure, returns the editorial-only catalogue rather than the
 * static seed's products/brands.
 */
export const getLiveCatalog = cache(async (): Promise<Catalog> => {
  try {
    return await cachedAssemble();
  } catch (error) {
    console.error("[shopify] Storefront API unreachable — serving editorial-only catalogue:", error);
    return EMPTY_COMMERCE_CATALOG;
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

  return data.products.edges.map((edge) => toProduct(edge.node, brandByCollectionHandle));
}

const cachedRail = unstable_cache(fetchRail, ["shopify-home-rail"], {
  revalidate: REVALIDATE_SECONDS,
  tags: ["shopify-catalog"],
});
/**
 * Homepage rail picks driven by real, live Shopify sort signals — "Best
 * Sellers" is Shopify's actual sales-ranked sort, "Trending" is newest-added,
 * "Exclusive" is highest-priced. Returns an empty list (rail renders nothing)
 * if the Storefront API is unreachable, rather than substituting static picks.
 */
export const getHomeRail = cache(async (spec: HomeRailSpec): Promise<Product[]> => {
  try {
    return await cachedRail(spec);
  } catch (error) {
    console.error("[shopify] home rail unavailable:", error);
    return [];
  }
});
