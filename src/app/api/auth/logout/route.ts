import { accountsEnabled } from "@/lib/shopify/oidc";
import { NextResponse } from "next/server";
import { POST_LOGOUT_REDIRECT_URI, getOidcConfig } from "@/lib/shopify/oidc";
import { clearTokenCookies, getIdToken } from "@/lib/shopify/session";

/** Clears the local session and ends the Shopify hosted session too, so a
 *  fresh sign-in always shows the OTP form rather than silently resuming. */
export async function GET() {
  if (!accountsEnabled) return NextResponse.json({ error: "Customer sign-in requires Shopify account configuration." }, { status: 503 });
  const idToken = await getIdToken();
  await clearTokenCookies();

  if (!idToken) return NextResponse.redirect(POST_LOGOUT_REDIRECT_URI);

  const config = await getOidcConfig();
  const url = new URL(config.end_session_endpoint);
  url.searchParams.set("id_token_hint", idToken);
  url.searchParams.set("post_logout_redirect_uri", POST_LOGOUT_REDIRECT_URI);
  return NextResponse.redirect(url);
}
