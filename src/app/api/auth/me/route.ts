import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/shopify/customer";

/** Lightweight session probe for the header — never errors, never caches. */
export async function GET() {
  try {
    const customer = await getCustomer();
    if (!customer) return NextResponse.json({ signedIn: false });
    return NextResponse.json({
      signedIn: true,
      firstName: customer.firstName,
      email: customer.email,
    });
  } catch {
    return NextResponse.json({ signedIn: false });
  }
}
