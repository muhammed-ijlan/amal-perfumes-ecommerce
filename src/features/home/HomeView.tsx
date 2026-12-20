"use client";

import { useCatalog } from "@/data/catalog-context";

import { useCart } from "@/features/cart/CartProvider";

import { ROUTES } from "@/constants/routes";
import { Hero } from "./sections/Hero";
import {
  BrandHouses,
  FaqBand,
  ProductFilms,
  ProductRail,
  PromoBanner,
  TrustStrip,
  VisionBand,
  WhyChoose,
} from "./sections/Showcase";
import { FamilyExplorer, MoodOccasion, NotesExplorer } from "./sections/Discovery";
import { HouseStories, ImmersiveCTA, LayeringGuide } from "./sections/Editorial";
import { OudChapters, FragranceSpotlights } from "./sections/FragranceFeatures";
import type { Product } from "@/types/catalog";



export interface HomeViewProps {
  /** Live Shopify BEST_SELLING sort. */
  bestSellers: Product[];
  /** Live Shopify CREATED_AT (newest) sort. */
  trending: Product[];
  /** Live Shopify PRICE (highest) sort. */
  exclusive: Product[];
}

/**
 * Homepage — the live-site section order, elevated with scroll-reveal
 * animations, scent-discovery bands, fragrance guides and an SEO FAQ band.
 */
export function HomeView({ bestSellers, trending, exclusive }: HomeViewProps) {
  const { banners } = useCatalog();
  const { add } = useCart();

  return (
    <main>
      <Hero />
      <BrandHouses />
      <TrustStrip />

      <div id="best-sellers" className="scroll-mt-28" />
      <ProductRail
        eyebrow="The Collection"
        title="Explore Our Best Sellers"
        action={{ label: "View All", href: ROUTES.shop }}
        products={bestSellers}
        onAdd={add}
      />

      <FamilyExplorer />
      <OudChapters />

      <ProductRail
        eyebrow="Most Wanted"
        title="Trending Fragrances"
        action={{ label: "View All", href: ROUTES.shop }}
        products={trending}
        onAdd={add}
      />

      <MoodOccasion />

      <PromoBanner
        src={banners.rasasiLattafa}
        alt="Rasasi and Lattafa fragrances"
        href={ROUTES.collection("rasasi-perfumes")}
      />

      <ProductRail
        eyebrow="Premium Selection"
        title="Exclusive Scents"
        action={{ label: "View All", href: ROUTES.shop }}
        products={exclusive}
        cols={6}
        compact
        onAdd={add}
      />

      <NotesExplorer onAdd={add} />
      <LayeringGuide />
      <ProductFilms />
      <FragranceSpotlights />
      <HouseStories />
      <VisionBand />
      <FaqBand />
      <WhyChoose />
      <ImmersiveCTA />
    </main>
  );
}
