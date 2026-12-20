import { NextResponse, type NextRequest } from "next/server";
import {
  addCartLine,
  updateDiscounts,
  createCart,
  getCart,
  removeCartLine,
  updateCartLine,
  type CartSnapshot,
} from "@/lib/shopify/cart";

/** Server bridge to Shopify's Cart API — the private Storefront token never
 *  reaches the browser; CartProvider talks to this route instead. */

interface CartActionBody {
  action: "read" | "add" | "update" | "remove" | "discount";
  codes?: string[];
  cartId?: string;
  variantId?: string;
  lineId?: string;
  qty?: number;
}

export async function POST(request: NextRequest) {
  let body: CartActionBody;
  try {
    body = (await request.json()) as CartActionBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body || typeof body !== "object") return badRequest("Invalid cart request");
  if (body.qty !== undefined && (!Number.isSafeInteger(body.qty) || body.qty < 1))
    return badRequest("Quantity must be a positive integer");

  try {
    let cart: CartSnapshot;
    switch (body.action) {
      case "read":
        if (!body.cartId) return badRequest("Missing cart ID");
        return NextResponse.json({ cart: await getCart(body.cartId) });
      case "discount": {
        if (!body.cartId || !Array.isArray(body.codes) || body.codes.length > 250 ||
          body.codes.some(c => typeof c !== "string" || !c.trim() || c.length > 255))
          return badRequest("Invalid discount codes");
        cart = await updateDiscounts(body.cartId, body.codes);
        break;
      }
      case "add": {
        if (!body.variantId) return badRequest("variantId is required");
        const qty = body.qty ?? 1;
        cart = body.cartId
          ? await addCartLine(body.cartId, body.variantId, qty)
          : await createCart(body.variantId, qty);
        break;
      }
      case "update": {
        if (!body.cartId || !body.lineId || !body.qty) {
          return badRequest("cartId, lineId and qty are required");
        }
        cart = await updateCartLine(body.cartId, body.lineId, body.qty);
        break;
      }
      case "remove": {
        if (!body.cartId || !body.lineId) return badRequest("cartId and lineId are required");
        cart = await removeCartLine(body.cartId, body.lineId);
        break;
      }
      default:
        return badRequest("Unknown action");
    }
    return NextResponse.json({ cart });
  } catch {
    return NextResponse.json({ error: "Unable to update cart" }, { status: 500 });
  }
}

const badRequest = (error: string) => NextResponse.json({ error }, { status: 400 });
