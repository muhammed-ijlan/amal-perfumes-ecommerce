import { NextResponse, type NextRequest } from "next/server";
import {
  CustomerError,
  createAddress,
  deleteAddress,
  setDefaultAddress,
  updateAddress,
  type AddressInput,
} from "@/lib/shopify/customer";

interface AddressActionBody {
  action: "create" | "update" | "delete" | "setDefault";
  id?: string;
  address?: AddressInput;
}

export async function POST(request: NextRequest) {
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
        return NextResponse.json({ address: await createAddress(body.address) });
      }
      case "update": {
        if (!body.id || !body.address) return badRequest("id and address are required");
        return NextResponse.json({ address: await updateAddress(body.id, body.address) });
      }
      case "delete": {
        if (!body.id) return badRequest("id is required");
        await deleteAddress(body.id);
        return NextResponse.json({ ok: true });
      }
      case "setDefault": {
        if (!body.id) return badRequest("id is required");
        await setDefaultAddress(body.id);
        return NextResponse.json({ ok: true });
      }
      default:
        return badRequest("Unknown action");
    }
  } catch (error) {
    if (error instanceof CustomerError) {
      const status = error.message === "Not signed in." ? 401 : 422;
      return NextResponse.json({ error: error.message }, { status });
    }
    console.error("[account] address action:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

const badRequest = (error: string) => NextResponse.json({ error }, { status: 400 });
