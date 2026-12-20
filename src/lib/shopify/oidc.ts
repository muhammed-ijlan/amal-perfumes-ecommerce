import "server-only";
import { randomBytes, createHash } from "crypto";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { unstable_cache } from "next/cache";

/**
 * Shopify's new Customer Accounts (email OTP, magic links, etc.) live behind
 * an OAuth 2.0 / OIDC flow — the actual sign-in UI is Shopify-hosted, we only
 * drive the redirect + token exchange. Endpoints are discovered per Shopify's
 * guidance rather than hardcoded, since the API version segment can change.
 */

const storeDomain = process.env.SHOPIFY_STORE_DOMAIN;
const clientId = process.env.SHOPIFY_CUSTOMER_ACCOUNT_API_CLIENT_ID;
const appUrl = process.env.APP_URL?.replace(/\/+$/, "");

export const accountsEnabled = Boolean(storeDomain && clientId && appUrl);
if (!accountsEnabled && process.env.SHOPIFY_PUBLIC_PREVIEW !== "true") {
  throw new Error(
    "Missing Customer Account API env vars — set SHOPIFY_STORE_DOMAIN, SHOPIFY_CUSTOMER_ACCOUNT_API_CLIENT_ID and APP_URL in .env.local",
  );
}

export const CUSTOMER_ACCOUNT_CLIENT_ID = clientId ?? "";
export const REDIRECT_URI = `${appUrl}/api/auth/callback`;
export const POST_LOGOUT_REDIRECT_URI = `${appUrl}/`;
export const OAUTH_SCOPE = "openid email customer-account-api:full";

interface OidcConfig {
  issuer: string;
  authorization_endpoint: string;
  token_endpoint: string;
  end_session_endpoint: string;
  jwks_uri: string;
}

interface CustomerAccountApiConfig {
  graphql_api: string;
}

const fetchOidcConfig = unstable_cache(
  async (): Promise<OidcConfig> => {
    const res = await fetch(`https://${storeDomain}/.well-known/openid-configuration`);
    if (!res.ok) throw new Error(`OIDC discovery failed: ${res.status}`);
    return res.json();
  },
  ["shopify-oidc-config"],
  { revalidate: 86_400 },
);

const fetchCustomerAccountApiConfig = unstable_cache(
  async (): Promise<CustomerAccountApiConfig> => {
    const res = await fetch(`https://${storeDomain}/.well-known/customer-account-api`);
    if (!res.ok) throw new Error(`Customer Account API discovery failed: ${res.status}`);
    return res.json();
  },
  ["shopify-customer-account-api-config"],
  { revalidate: 86_400 },
);

export async function getOidcConfig(): Promise<OidcConfig> {
  return fetchOidcConfig();
}

export async function getCustomerAccountGraphqlEndpoint(): Promise<string> {
  return (await fetchCustomerAccountApiConfig()).graphql_api;
}

let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;

/** Verifies signature, issuer and audience; returns the decoded claims. */
export async function verifyIdToken(idToken: string): Promise<{ sub: string; email?: string }> {
  const config = await getOidcConfig();
  jwks ??= createRemoteJWKSet(new URL(config.jwks_uri));
  const { payload } = await jwtVerify(idToken, jwks, {
    issuer: config.issuer,
    audience: CUSTOMER_ACCOUNT_CLIENT_ID,
  });
  return { sub: payload.sub as string, email: payload.email as string | undefined };
}

function base64url(input: Buffer): string {
  return input.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function generateCodeVerifier(): string {
  return base64url(randomBytes(32));
}

export function generateCodeChallenge(verifier: string): string {
  return base64url(createHash("sha256").update(verifier).digest());
}

export function generateRandomToken(): string {
  return base64url(randomBytes(16));
}
