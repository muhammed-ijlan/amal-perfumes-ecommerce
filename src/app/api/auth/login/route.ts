import { accountsEnabled } from "@/lib/shopify/oidc";
import { NextResponse } from "next/server";
import {
  CUSTOMER_ACCOUNT_CLIENT_ID,
  OAUTH_SCOPE,
  REDIRECT_URI,
  generateCodeChallenge,
  generateCodeVerifier,
  generateRandomToken,
  getOidcConfig,
} from "@/lib/shopify/oidc";
import { setOAuthChallengeCookies } from "@/lib/shopify/session";

/** Starts sign-in: sends the shopper to Shopify's hosted login (email OTP,
 *  same flow as the live storefront) and comes back to /api/auth/callback. */
export async function GET() {
  if (!accountsEnabled) return NextResponse.redirect("https://shopify.com/98299216186/account");
  const config = await getOidcConfig();
  const state = generateRandomToken();
  const verifier = generateCodeVerifier();
  const challenge = generateCodeChallenge(verifier);

  await setOAuthChallengeCookies(state, verifier);

  const url = new URL(config.authorization_endpoint);
  url.searchParams.set("client_id", CUSTOMER_ACCOUNT_CLIENT_ID);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("redirect_uri", REDIRECT_URI);
  url.searchParams.set("scope", OAUTH_SCOPE);
  url.searchParams.set("state", state);
  url.searchParams.set("code_challenge", challenge);
  url.searchParams.set("code_challenge_method", "S256");

  return NextResponse.redirect(url);
}
