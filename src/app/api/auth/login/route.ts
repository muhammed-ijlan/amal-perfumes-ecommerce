import { NextResponse, type NextRequest } from "next/server";
import { CustomerError, loginCustomer } from "@/lib/shopify/customer";
import { setCustomerCookie } from "@/lib/shopify/session";

export async function POST(request: NextRequest) {
  let body: { email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (!body.email || !body.password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  try {
    const session = await loginCustomer(body.email, body.password);
    await setCustomerCookie(session);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof CustomerError) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    console.error("[auth] login:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
