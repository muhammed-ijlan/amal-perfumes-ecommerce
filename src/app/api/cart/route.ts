import { NextResponse, type NextRequest } from "next/server";
import {
  addCartLine,
  createCart,
  getCart,
  removeCartLine,
  updateCartLine,
  type CartSnapshot,
} from "@/lib/shopify/cart";

/** Server bridge to Shopify's Cart API — the private Storefront token never
 *  reaches the browser; CartProvider talks to this route instead. */

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ cart: null });
  try {
    return NextResponse.json({ cart: await getCart(id) });
  } catch (error) {
    return NextResponse.json({ error: message(error) }, { status: 500 });
  }
}

interface CartActionBody {
  action: "add" | "update" | "remove";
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

  try {
    let cart: CartSnapshot;
    switch (body.action) {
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
  } catch (error) {
    return NextResponse.json({ error: message(error) }, { status: 500 });
  }
}

const badRequest = (error: string) => NextResponse.json({ error }, { status: 400 });
const message = (error: unknown) => (error instanceof Error ? error.message : String(error));
