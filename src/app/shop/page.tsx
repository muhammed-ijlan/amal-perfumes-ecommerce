import type { Metadata } from "next";
import { ShopView } from "@/features/shop/ShopView";

export const metadata: Metadata = {
  title: "Shop All",
  description:
    "Every fragrance at Amal Perfumes in one place — search and filter by brand, price and availability across 100% genuine Oudh, attar and Eau de Parfum.",
};

export default function ShopPage() {
  return <ShopView />;
}
