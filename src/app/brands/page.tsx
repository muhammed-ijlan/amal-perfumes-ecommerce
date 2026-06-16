import type { Metadata } from "next";
import { BrandsView } from "@/features/brands/BrandsView";

export const metadata: Metadata = {
  title: "Brands",
  description:
    "The fragrance houses we carry — Lattafa, Ahmed Al Maghribi, Rasasi, Afnan, French Avenue and more. Every bottle 100% genuine.",
};

export default function BrandsPage() {
  return <BrandsView />;
}
