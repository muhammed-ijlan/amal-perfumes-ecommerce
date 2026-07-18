import { NextResponse, type NextRequest } from "next/server";
import { CustomerError, updateProfile } from "@/lib/shopify/customer";
import { getCustomerToken, setCustomerCookie } from "@/lib/shopify/session";

export async function POST(request: NextRequest) {
  const token = await getCustomerToken();
  if (!token) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  let body: { firstName?: string; lastName?: string; phone?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (!body.firstName || !body.lastName) {
    return NextResponse.json({ error: "First and last name are required." }, { status: 400 });
  }

  try {
    const refreshed = await updateProfile(token, {
      firstName: body.firstName,
      lastName: body.lastName,
      phone: body.phone,
    });
    if (refreshed) await setCustomerCookie(refreshed);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof CustomerError) {
      return NextResponse.json({ error: error.message }, { status: 422 });
    }
    console.error("[account] profile update:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
