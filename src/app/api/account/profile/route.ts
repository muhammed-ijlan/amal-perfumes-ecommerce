import { NextResponse, type NextRequest } from "next/server";
import { CustomerError, updateProfile } from "@/lib/shopify/customer";

export async function POST(request: NextRequest) {
  let body: { firstName?: string; lastName?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (!body.firstName || !body.lastName) {
    return NextResponse.json({ error: "First and last name are required." }, { status: 400 });
  }

  try {
    await updateProfile({ firstName: body.firstName, lastName: body.lastName });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof CustomerError) {
      return NextResponse.json({ error: error.message }, { status: error.message === "Not signed in." ? 401 : 422 });
    }
    console.error("[account] profile update:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
