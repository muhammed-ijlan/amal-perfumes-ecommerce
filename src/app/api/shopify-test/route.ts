import { NextResponse } from "next/server";
import { getShopInfo, getStorefrontProducts, toAppProduct } from "@/lib/shopify/storefront";

/**
 * Temporary connectivity check for the Shopify Storefront API integration —
 * confirms the store domain + token resolve, and previews live product data
 * mapped into this app's `Product` shape. Not linked from the UI; hit
 * directly at /api/shopify-test. Safe to delete once the real migration
 * (swapping src/data/catalog.ts for live queries) begins.
 */
export async function GET() {
  try {
    const [shop, rawProducts] = await Promise.all([getShopInfo(), getStorefrontProducts(10)]);

    return NextResponse.json({
      ok: true,
      shop,
      productCount: rawProducts.length,
      products: rawProducts.map(toAppProduct),
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    );
  }
}
