import { NextResponse } from "next/server";
import { logoutCustomer } from "@/lib/shopify/customer";
import { clearCustomerCookie, getCustomerToken } from "@/lib/shopify/session";

export async function POST() {
  const token = await getCustomerToken();
  if (token) await logoutCustomer(token);
  await clearCustomerCookie();
  return NextResponse.json({ ok: true });
}
