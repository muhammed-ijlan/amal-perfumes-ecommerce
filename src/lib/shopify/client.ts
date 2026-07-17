import "server-only";
import { createStorefrontApiClient } from "@shopify/storefront-api-client";

/**
 * Shopify Storefront API client — server-only (uses the private access token,
 * which must never reach the browser bundle; the `server-only` import throws
 * a build error if this file is ever pulled into client code).
 */
const storeDomain = process.env.SHOPIFY_STORE_DOMAIN;
const privateAccessToken = process.env.SHOPIFY_STOREFRONT_API_TOKEN;
const apiVersion = process.env.SHOPIFY_STOREFRONT_API_VERSION ?? "2025-10";

if (!storeDomain || !privateAccessToken) {
  throw new Error(
    "Missing Shopify Storefront API env vars — set SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_API_TOKEN in .env.local",
  );
}

export const shopifyClient = createStorefrontApiClient({
  storeDomain,
  apiVersion,
  privateAccessToken,
  clientName: "amal-perfumes",
});
