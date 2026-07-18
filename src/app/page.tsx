import { HomeView } from "@/features/home/HomeView";
import { getHomeRail } from "@/lib/shopify/live-catalog";

const RAIL_SIZE = 8;

export default async function HomePage() {
  const [bestSellers, trending, exclusive] = await Promise.all([
    getHomeRail({ sortKey: "BEST_SELLING", reverse: false, first: RAIL_SIZE }),
    getHomeRail({ sortKey: "CREATED_AT", reverse: true, first: RAIL_SIZE }),
    getHomeRail({ sortKey: "PRICE", reverse: true, first: 6 }),
  ]);

  return <HomeView bestSellers={bestSellers} trending={trending} exclusive={exclusive} />;
}
