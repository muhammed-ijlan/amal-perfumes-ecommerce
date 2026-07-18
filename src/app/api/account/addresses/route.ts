import { NextResponse, type NextRequest } from "next/server";
import {
  CustomerError,
  createAddress,
  deleteAddress,
  setDefaultAddress,
  updateAddress,
  type AddressInput,
} from "@/lib/shopify/customer";
import { getCustomerToken } from "@/lib/shopify/session";

interface AddressActionBody {
  action: "create" | "update" | "delete" | "setDefault";
  id?: string;
  address?: AddressInput;
}

export async function POST(request: NextRequest) {
  const token = await getCustomerToken();
  if (!token) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  let body: AddressActionBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  try {
    switch (body.action) {
      case "create": {
        if (!body.address) return badRequest("address is required");
        return NextResponse.json({ address: await createAddress(token, body.address) });
      }
      case "update": {
        if (!body.id || !body.address) return badRequest("id and address are required");
        return NextResponse.json({ address: await updateAddress(token, body.id, body.address) });
      }
      case "delete": {
        if (!body.id) return badRequest("id is required");
        await deleteAddress(token, body.id);
        return NextResponse.json({ ok: true });
      }
      case "setDefault": {
        if (!body.id) return badRequest("id is required");
        await setDefaultAddress(token, body.id);
        return NextResponse.json({ ok: true });
      }
      default:
        return badRequest("Unknown action");
    }
  } catch (error) {
    if (error instanceof CustomerError) {
      return NextResponse.json({ error: error.message }, { status: 422 });
    }
    console.error("[account] address action:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

const badRequest = (error: string) => NextResponse.json({ error }, { status: 400 });
