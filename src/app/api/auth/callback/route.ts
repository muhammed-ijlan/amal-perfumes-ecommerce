import { accountsEnabled } from "@/lib/shopify/oidc";
import { NextResponse, type NextRequest } from "next/server";
import { CUSTOMER_ACCOUNT_CLIENT_ID, REDIRECT_URI, getOidcConfig, verifyIdToken } from "@/lib/shopify/oidc";
import { consumeOAuthChallengeCookies, setTokenCookies } from "@/lib/shopify/session";
import { ROUTES } from "@/constants/routes";

interface TokenResponse {
  access_token: string;
  refresh_token: string;
  id_token: string;
  expires_in: number;
  error?: string;
  error_description?: string;
}

/** Shopify redirects here after the shopper completes hosted sign-in (OTP). */
export async function GET(request: NextRequest) {
  if (!accountsEnabled) return NextResponse.json({ error: "Customer sign-in requires Shopify account configuration." }, { status: 503 });
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const { state: expectedState, verifier } = await consumeOAuthChallengeCookies();

  if (!code || !state || !verifier || state !== expectedState) {
    return NextResponse.redirect(new URL(`${ROUTES.home}?login_error=1`, request.url));
  }

  try {
    const config = await getOidcConfig();
    const body = new URLSearchParams({
      grant_type: "authorization_code",
      client_id: CUSTOMER_ACCOUNT_CLIENT_ID,
      redirect_uri: REDIRECT_URI,
      code,
      code_verifier: verifier,
    });
    const res = await fetch(config.token_endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    const payload: TokenResponse = await res.json();
    if (!res.ok || !payload.access_token) {
      throw new Error(payload.error_description ?? payload.error ?? `Token exchange failed: ${res.status}`);
    }

    await verifyIdToken(payload.id_token);
    await setTokenCookies({
      accessToken: payload.access_token,
      refreshToken: payload.refresh_token,
      idToken: payload.id_token,
      expiresIn: payload.expires_in,
    });

    return NextResponse.redirect(new URL(ROUTES.account, request.url));
  } catch (error) {
    console.error("[auth] callback:", error);
    return NextResponse.redirect(new URL(`${ROUTES.home}?login_error=1`, request.url));
  }
}
