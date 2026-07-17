"use client";

import { useMemo } from "react";
import { useCart } from "@/features/cart/CartProvider";
import { CATALOG } from "@/data/catalog";
import { useCatalog } from "@/data/catalog-context";
import { ROUTES } from "@/constants/routes";
import { imagedFirst, pickByHandles } from "@/lib/selectors";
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
import { OudChapters, ScrollStory } from "./sections/ScrollStory";

const { sections, banners } = CATALOG;

/**
 * Homepage — the live-site section order, elevated with scroll-reveal
 * animations, scent-discovery bands, pinned story sections and an SEO FAQ band.
 */
export function HomeView() {
  const { add } = useCart();
  const catalog = useCatalog();
  const bestSellers = useMemo(() => pickByHandles(catalog, sections.bestSellers), [catalog]);
  const trending = useMemo(() => imagedFirst(pickByHandles(catalog, sections.trending)), [catalog]);
  const exclusive = useMemo(() => imagedFirst(pickByHandles(catalog, sections.exclusive)), [catalog]);

  return (
    <main>
      <Hero />
      <BrandHouses />
      <TrustStrip />

      <ProductRail
        eyebrow="The Collection"
        title="Explore Our Best Sellers"
        action={{ label: "View All", href: ROUTES.collection("ahmed-al-maghribi") }}
        products={bestSellers}
        onAdd={add}
      />

      <FamilyExplorer />
      <OudChapters />

      <ProductRail
        eyebrow="Most Wanted"
        title="Trending Fragrances"
        action={{ label: "View All", href: ROUTES.collection("lattafa-collection") }}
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
        eyebrow="The Hawas Line"
        title="Exclusive Scents"
        action={{ label: "View All", href: ROUTES.collection("rasasi-perfumes") }}
        products={exclusive}
        cols={6}
        compact
        onAdd={add}
      />

      <NotesExplorer onAdd={add} />
      <LayeringGuide />
      <ProductFilms />
      <ScrollStory />
      <HouseStories />
      <VisionBand />
      <FaqBand />
      <WhyChoose />
      <ImmersiveCTA />
    </main>
  );
}
