import "server-only";
import { cookies } from "next/headers";
import type { CustomerSession } from "./customer";

/** Customer access token lives in an httpOnly cookie — never readable from
 *  client-side JS. Expiry mirrors the Shopify token's own expiresAt. */

const COOKIE_NAME = "customer_token";

export async function setCustomerCookie(session: CustomerSession): Promise<void> {
  (await cookies()).set(COOKIE_NAME, session.accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    expires: new Date(session.expiresAt),
    path: "/",
  });
}

export async function getCustomerToken(): Promise<string | undefined> {
  return (await cookies()).get(COOKIE_NAME)?.value;
}

export async function clearCustomerCookie(): Promise<void> {
  (await cookies()).delete(COOKIE_NAME);
}
