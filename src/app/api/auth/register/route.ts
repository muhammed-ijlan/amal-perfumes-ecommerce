import { NextResponse, type NextRequest } from "next/server";
import { CustomerError, registerCustomer } from "@/lib/shopify/customer";
import { setCustomerCookie } from "@/lib/shopify/session";

export async function POST(request: NextRequest) {
  let body: { firstName?: string; lastName?: string; email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (!body.firstName || !body.lastName || !body.email || !body.password) {
    return NextResponse.json({ error: "All fields are required." }, { status: 400 });
  }

  try {
    const session = await registerCustomer({
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      password: body.password,
    });
    await setCustomerCookie(session);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof CustomerError) {
      return NextResponse.json({ error: error.message }, { status: 422 });
    }
    console.error("[auth] register:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
