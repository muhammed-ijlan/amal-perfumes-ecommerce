import "server-only";
import { cookies } from "next/headers";

/**
 * Customer Account API session — access/refresh/id tokens live in httpOnly
 * cookies, never readable from client-side JS. The access token is short-
 * lived; getValidAccessToken() (in customer.ts) refreshes it transparently
 * using the refresh token when it's stale.
 */

const ACCESS_COOKIE = "ca_access_token";
const REFRESH_COOKIE = "ca_refresh_token";
const ID_COOKIE = "ca_id_token";
const EXPIRES_COOKIE = "ca_expires_at";

const isProd = process.env.NODE_ENV === "production";

export interface TokenSet {
  accessToken: string;
  refreshToken: string;
  idToken: string;
  expiresIn: number;
}

export async function setTokenCookies(tokens: TokenSet): Promise<void> {
  const store = await cookies();
  const expiresAt = Date.now() + tokens.expiresIn * 1000;
  // Refresh tokens outlive access tokens by a long margin, so cookies carry
  // no explicit `expires` — they're session-length and pruned on logout.
  const opts = { httpOnly: true, sameSite: "lax" as const, secure: isProd, path: "/" };
  store.set(ACCESS_COOKIE, tokens.accessToken, opts);
  store.set(REFRESH_COOKIE, tokens.refreshToken, opts);
  store.set(ID_COOKIE, tokens.idToken, opts);
  store.set(EXPIRES_COOKIE, String(expiresAt), opts);
}

export async function getAccessToken(): Promise<string | undefined> {
  return (await cookies()).get(ACCESS_COOKIE)?.value;
}

export async function getRefreshToken(): Promise<string | undefined> {
  return (await cookies()).get(REFRESH_COOKIE)?.value;
}

export async function getIdToken(): Promise<string | undefined> {
  return (await cookies()).get(ID_COOKIE)?.value;
}

export async function isAccessTokenStale(): Promise<boolean> {
  const expiresAt = (await cookies()).get(EXPIRES_COOKIE)?.value;
  // 60s safety margin so we don't race a token that's about to expire mid-request.
  return !expiresAt || Date.now() > Number(expiresAt) - 60_000;
}

export async function clearTokenCookies(): Promise<void> {
  const store = await cookies();
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
  store.delete(ID_COOKIE);
  store.delete(EXPIRES_COOKIE);
}

// --- Transient PKCE round-trip state (login -> callback only) ---

const OAUTH_STATE_COOKIE = "oauth_state";
const OAUTH_VERIFIER_COOKIE = "oauth_verifier";

export async function setOAuthChallengeCookies(state: string, verifier: string): Promise<void> {
  const store = await cookies();
  // Short-lived: the round trip through Shopify's hosted login is seconds to
  // minutes, never longer than a browser session.
  const opts = { httpOnly: true, sameSite: "lax" as const, secure: isProd, path: "/", maxAge: 600 };
  store.set(OAUTH_STATE_COOKIE, state, opts);
  store.set(OAUTH_VERIFIER_COOKIE, verifier, opts);
}

export async function consumeOAuthChallengeCookies(): Promise<{ state?: string; verifier?: string }> {
  const store = await cookies();
  const state = store.get(OAUTH_STATE_COOKIE)?.value;
  const verifier = store.get(OAUTH_VERIFIER_COOKIE)?.value;
  store.delete(OAUTH_STATE_COOKIE);
  store.delete(OAUTH_VERIFIER_COOKIE);
  return { state, verifier };
}
