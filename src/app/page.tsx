import { HomeView } from "@/features/home/HomeView";
import { collectionItems, getHomeRail, getLiveCatalog } from "@/lib/shopify/live-catalog";
import type { ProductSortKey } from "@/lib/shopify/types";

export default async function HomePage() {
  const catalog = await getLiveCatalog();
  async function rail(handle: string, sortKey: ProductSortKey, first = 8) {
    const featured = await collectionItems(handle, catalog).catch(() => null);
    return featured ? featured.products.slice(0, first)
      : getHomeRail({ sortKey, reverse: sortKey !== "BEST_SELLING", first });
  }
  const [bestSellers, trending, exclusive] = await Promise.all([
    rail("best-sellers", "BEST_SELLING"),
    rail("trending-fragrances", "CREATED_AT"),
    rail("exclusive-scents", "PRICE", 6),
  ]);
  return <HomeView bestSellers={bestSellers} trending={trending} exclusive={exclusive} />;
}
