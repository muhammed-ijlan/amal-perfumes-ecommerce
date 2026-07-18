"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { Container } from "@/components/layout/Container";
import { RemoteImage } from "@/components/media/RemoteImage";
import { Reveal } from "@/components/motion/Reveal";
import { SITE_CONTENT } from "@/data/site-content";
import { useCatalog } from "@/data/catalog-context";
import { ROUTES } from "@/constants/routes";
import { formatINR } from "@/lib/format";
import { imagedFirst, productsByBrand } from "@/lib/selectors";
import type { Brand, Catalog, Product } from "@/types/catalog";

const storyByHandle = new Map(SITE_CONTENT.brandStories.map((story) => [story.handle, story]));

interface House extends Brand {
  count: number;
  inStock: number;
  min: number | null;
  max: number | null;
  picks: Product[];
  story: string | null;
  hero: string | null;
}

function enrich(catalog: Catalog, brand: Brand): House {
  const items = productsByBrand(catalog, brand.name);
  const prices = items.map((p) => p.price);
  const picks = imagedFirst(items).slice(0, 3);
  const story = storyByHandle.get(brand.handle);
  return {
    ...brand,
    count: items.length,
    inStock: items.filter((p) => !p.soldOut).length,
    min: prices.length ? Math.min(...prices) : null,
    max: prices.length ? Math.max(...prices) : null,
    picks,
    story: story?.story ?? null,
    hero: story?.hero ?? picks[0]?.img ?? null,
  };
}

/** Brands index — every authorised house with facts from the catalogue. */
export function BrandsView() {
  const catalog = useCatalog();
  const houses = useMemo(
    () => catalog.brands.map((brand) => enrich(catalog, brand)).sort((a, b) => b.count - a.count),
    [catalog],
  );

  return (
    <main className="bg-surface-page">
      <section className="bg-surface-inverse border-b border-line-on-dark">
        <Container className="py-16 flex flex-col gap-3">
          <nav className="flex gap-2 font-sans text-2xs tracking-caps uppercase text-text-on-dark-muted">
            <Link href={ROUTES.home}>Home</Link>
            <span>/</span>
            <span className="text-gold-300">Brands</span>
          </nav>
          <h1 className="text-ivory-50 text-3xl max-mobile:text-2xl">The Houses We Carry</h1>
          <p className="font-sans text-base text-text-on-dark-muted max-w-[56ch]">
            {catalog.brands.length} authorised fragrance houses — every bottle 100% genuine, sourced directly
            from brand partners.
          </p>
        </Container>
      </section>

      <Container as="section" className="pt-12 pb-24 grid grid-cols-2 gap-6 max-tablet:grid-cols-1">
        {houses.map((house, i) => (
          <Reveal key={house.handle} delay={(i % 2) * 90}>
            <HouseCard house={house} />
          </Reveal>
        ))}
      </Container>
    </main>
  );
}

function HouseCard({ house }: { house: House }) {
  const priceRange =
    house.min !== null
      ? `${formatINR(house.min)}${house.max !== null && house.max !== house.min ? ` – ${formatINR(house.max)}` : ""}`
      : null;

  return (
    <article className="group grid grid-cols-[0.85fr_1.15fr] overflow-hidden h-full bg-surface-card rounded-sm border border-line shadow-card transition-[border-color_280ms_var(--ease-luxe),box-shadow_280ms_var(--ease-luxe)] hover:border-gold-500 hover:shadow-raised max-mobile:grid-cols-1">
      <Link
        href={ROUTES.collection(house.handle)}
        className="relative grid place-items-center min-h-[230px] bg-noir-950 overflow-hidden text-center max-mobile:min-h-[150px]"
        aria-label={`Shop ${house.name}`}
      >
        {house.hero ? (
          <RemoteImage
            src={house.hero}
            alt=""
            fill
            className="opacity-35 scale-100 transition-[transform_600ms_var(--ease-luxe)] group-hover:scale-[1.06]"
          />
        ) : null}
        <span className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(20,16,10,0.25),rgba(20,16,10,0.75))]" />
        <RemoteImage
          src={house.logo}
          alt={`${house.name} logo`}
          className="relative z-[1] max-h-16 max-w-[70%] object-contain [filter:grayscale(1)_brightness(1.7)]"
        />
      </Link>

      <div className="p-8 flex flex-col gap-2.5 max-mobile:p-6">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-xl">{house.name}</h2>
          <span className="font-sans text-2xs tracking-caps uppercase text-text-accent whitespace-nowrap">
            {house.count} fragrance{house.count === 1 ? "" : "s"}
          </span>
        </div>
        {house.story ? (
          <p className="font-sans text-sm text-text-muted leading-normal">{house.story}</p>
        ) : null}
        {priceRange ? (
          <span className="font-sans text-sm text-text-body">
            {priceRange}
            <span className="text-text-faint"> · {house.inStock} in stock</span>
          </span>
        ) : null}
        {house.picks.length ? (
          <div className="flex flex-wrap gap-1.5 mt-0.5">
            {house.picks.map((product) => (
              <Link
                key={product.handle}
                href={ROUTES.product(product.handle)}
                className="py-[5px] px-3 bg-transparent border border-line-strong rounded-pill font-sans text-2xs tracking-wide text-text-muted transition-[color_160ms_var(--ease-luxe),border-color_160ms_var(--ease-luxe)] hover:text-text-body hover:border-gold-400"
              >
                {product.title}
              </Link>
            ))}
          </div>
        ) : null}
        <Link
          href={ROUTES.collection(house.handle)}
          className="mt-auto self-start pt-2.5 inline-flex items-center gap-2 font-sans text-xs font-medium tracking-caps uppercase text-text-body transition-[color_160ms_var(--ease-luxe)] group-hover:text-accent-strong"
        >
          Explore the House <Icon name="arrowRight" size={13} />
        </Link>
      </div>
    </article>
  );
}
