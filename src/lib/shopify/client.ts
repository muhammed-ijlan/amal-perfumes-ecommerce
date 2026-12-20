import "server-only";
import { createStorefrontApiClient } from "@shopify/storefront-api-client";

/**
 * Shopify Storefront API client — server-only (uses the private access token,
 * which must never reach the browser bundle; the `server-only` import throws
 * a build error if this file is ever pulled into client code).
 */
const storeDomain = process.env.SHOPIFY_STORE_DOMAIN;
const privateAccessToken = process.env.SHOPIFY_STOREFRONT_API_TOKEN;
const apiVersion = process.env.SHOPIFY_STOREFRONT_API_VERSION ?? "2026-10";

export const publicPreview = process.env.SHOPIFY_PUBLIC_PREVIEW === "true" && !privateAccessToken;
if (!storeDomain || (!privateAccessToken && !publicPreview)) {
  throw new Error("Configure Shopify Storefront access in .env.local");
}

// Shopify allows public catalog and cart operations without a Storefront token.
// Do not silently downgrade a broken authenticated deployment to preview mode.
function publicClient(domain: string) {
  return {
    async request<T>(query: string, options?: { variables?: Record<string, unknown> }) {
      const result = await fetch(`https://${domain}/api/${apiVersion}/graphql.json`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, variables: options?.variables }),
        cache: "no-store",
      });
      if (!result.ok) throw new Error(`Shopify HTTP ${result.status}`);
      return (await result.json()) as { data?: T; errors?: { message: string }[] };
    },
  };
}

interface Storefront {
  request<T>(query: string, options?: { variables?: Record<string, unknown> }):
    Promise<{ data?: T; errors?: unknown }>;
}

export const shopifyClient: Storefront = privateAccessToken
  ? createStorefrontApiClient({ storeDomain, apiVersion, privateAccessToken, clientName: "amal-perfumes" })
  : publicClient(storeDomain);
