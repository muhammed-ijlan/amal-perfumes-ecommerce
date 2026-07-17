import "server-only";
import { shopifyClient } from "./client";
import { PRODUCTS_QUERY, SHOP_INFO_QUERY } from "./queries";
import type { ShopifyProductNode, ShopifyProductsResponse, ShopifyShopInfoResponse } from "./types";

/** Throws with the Storefront API's own error message on failure — surfaces
 *  bad tokens / wrong domain / GraphQL mistakes immediately instead of
 *  silently returning empty data. */
function unwrap<T>(data: T | undefined, errors: unknown): T {
  if (!data) {
    throw new Error(`Shopify Storefront API request failed: ${JSON.stringify(errors)}`);
  }
  return data;
}

/** Connectivity check — confirms the domain + token actually resolve to this store. */
export async function getShopInfo() {
  const { data, errors } = await shopifyClient.request<ShopifyShopInfoResponse>(SHOP_INFO_QUERY);
  return unwrap(data, errors).shop;
}

/** Live product list straight from the Storefront API (up to `first`, single page). */
export async function getStorefrontProducts(first = 20) {
  const { data, errors } = await shopifyClient.request<ShopifyProductsResponse>(PRODUCTS_QUERY, {
    variables: { first },
  });
  return unwrap(data, errors).products.edges.map((edge) => edge.node);
}

/** Normalises a raw Storefront product node into this app's existing `Product`
 *  shape (see src/types/catalog.ts) so it can drop into ProductCard etc.
 *  unchanged once the site switches over to live data. */
export function toAppProduct(node: ShopifyProductNode) {
  const price = Number(node.priceRange.minVariantPrice.amount);
  const compareAtRaw = node.compareAtPriceRange?.maxVariantPrice.amount;
  const compareAt = compareAtRaw && Number(compareAtRaw) > price ? Number(compareAtRaw) : null;
  const images = node.images.edges.map((edge) => edge.node);

  return {
    handle: node.handle,
    title: node.title,
    brand: node.vendor,
    price,
    compareAt,
    soldOut: !node.availableForSale,
    tags: node.tags,
    img: node.featuredImage?.url ?? images[0]?.url ?? null,
    imgAlt: images[1]?.url,
  };
}
