"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { SectionHeader, type SectionHeaderAction } from "@/components/layout/SectionHeader";
import { BrandTile } from "@/components/layout/BrandTile";
import { ProductCard } from "@/components/commerce/ProductCard";
import { Accordion } from "@/components/commerce/Accordion";
import { Icon } from "@/components/ui/Icon";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { RemoteImage } from "@/components/media/RemoteImage";
import { Reveal } from "@/components/motion/Reveal";
import { SITE_CONTENT } from "@/data/site-content";
import { useCatalog } from "@/data/catalog-context";
import { ROUTES } from "@/constants/routes";
import { TRUST_STRIP, WHY_CHOOSE_ICONS } from "@/constants/ui";
import type { Product } from "@/types/catalog";

const { videos, faq } = SITE_CONTENT;

/** "Premium Fragrance Houses" — centred partner directory. */
export function BrandHouses() {
  const { brands } = useCatalog();
  return (
    <section id="fragrance-houses" className="scroll-mt-28 border-b border-[#e9dfce] bg-[#faf7f0]">
      <Container className="py-16 max-mobile:py-10">
        <Reveal>
          <SectionHeader eyebrow="Authorised Partners" title="Premium Fragrance Houses" />
        </Reveal>
        <div className="mt-9 flex flex-wrap justify-center gap-4 max-mobile:mt-6 max-mobile:gap-3">
          {brands.map((brand, i) => (
            <Reveal
              key={brand.handle}
              className="min-w-0 w-[calc((100%-4rem)/5)] max-tablet:w-[calc((100%-2rem)/3)] max-mobile:w-[calc((100%-0.75rem)/2)]"
              delay={Math.min(i, 5) * 60}
            >
              <BrandTile brand={brand} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

/** Four-up trust strip beneath the brand grid. */
export function TrustStrip() {
  return (
    <section className="border-b border-line bg-surface-card">
      <Container className="flex flex-wrap justify-between gap-4 py-5">
        {TRUST_STRIP.map(({ icon, label }) => (
          <span
            key={label}
            className="inline-flex items-center gap-2.5 font-sans text-xs uppercase tracking-caps text-text-muted"
          >
            <Icon name={icon} size={18} className="text-gold-600" />
            {label}
          </span>
        ))}
      </Container>
    </section>
  );
}

export interface ProductRailProps {
  eyebrow: string;
  title: string;
  action?: SectionHeaderAction;
  products: Product[];
  onAdd: (product: Product) => void;
  /** Columns at desktop width (default 4). */
  cols?: number;
  compact?: boolean;
}

/** Reusable titled product grid (Best Sellers / Trending / Exclusive). */
export function ProductRail({
  eyebrow,
  title,
  action,
  products,
  onAdd,
  cols = 4,
  compact = false,
}: ProductRailProps) {
  return (
    <Container as="section" className="pt-24">
      <Reveal>
        <SectionHeader eyebrow={eyebrow} title={title} action={action} align="left" />
      </Reveal>
      <div
        className={[
          "mt-8 grid grid-cols-[repeat(var(--cols,4),minmax(0,1fr))] max-tablet:grid-cols-3 max-mobile:grid-cols-2",
          compact ? "gap-4" : "gap-x-6 gap-y-12",
        ].join(" ")}
        style={{ "--cols": cols } as CSSProperties}
      >
        {products.map((product, i) => (
          <Reveal key={product.handle} delay={Math.min(i, 5) * 70}>
            <ProductCard product={product} compact={compact} onAdd={onAdd} />
          </Reveal>
        ))}
      </div>
    </Container>
  );
}

/** Promo banner button linking to a collection. */
export function PromoBanner({ src, alt, href }: { src: string; alt: string; href: string }) {
  return (
    <Container as="section" className="pt-24">
      <Reveal>
        <Link
          href={href}
          aria-label={alt}
          className="block w-full overflow-hidden rounded-sm border border-line bg-surface-sunken"
        >
          <RemoteImage src={src} alt={alt} className="block aspect-[25/7] w-full object-contain" />
        </Link>
      </Reveal>
    </Container>
  );
}

/** YouTube product films on noir. */
export function ProductFilms() {
  return (
    <section className="mt-24 bg-surface-inverse">
      <Container className="py-16">
        <Reveal>
          <SectionHeader eyebrow="From the Houses" title="Watch the Story" inverse />
        </Reveal>
        <div className="mt-8 grid grid-cols-2 gap-6 max-mobile:grid-cols-1">
          {videos.map((video, i) => (
            <Reveal key={video.youtubeId} delay={i * 120}>
              <figure className="m-0 flex flex-col gap-3.5">
                <div className="relative aspect-video overflow-hidden rounded-sm border border-line-on-dark bg-noir-800">
                  <iframe
                    src={`https://www.youtube.com/embed/${video.youtubeId}?mute=1&loop=1&playlist=${video.youtubeId}`}
                    title={video.title}
                    loading="lazy"
                    allowFullScreen
                    allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                    className="absolute inset-0 h-full w-full border-0"
                  />
                </div>
                <figcaption className="font-display text-xl text-ivory-100">{video.title}</figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

/** Vision editorial band — store photo + brand mission. */
export function VisionBand() {
  const { store, banners } = useCatalog();
  const visionLede = store.vision.split(". ").slice(0, 2).join(". ") + ".";
  return (
    <section className="mt-24 bg-surface-inverse">
      <Container className="grid grid-cols-[1fr_1.1fr] items-center gap-16 py-24 max-tablet:grid-cols-1">
        <Reveal>
          <div className="overflow-hidden rounded-sm border border-line-on-dark">
            <RemoteImage
              src={banners.vision}
              alt="Inside the Amal Perfumes store, Bengaluru"
              className="block aspect-square w-full object-cover"
            />
          </div>
        </Reveal>
        <Reveal delay={150}>
          <div className="flex flex-col gap-[22px]">
            <span className="eyebrow eyebrow-dark">The Vision Behind Amal Perfumes</span>
            <p className="m-0 font-display text-2xl leading-[1.45] text-ivory-100">{visionLede}</p>
            <p className="m-0 max-w-[52ch] font-sans text-base text-text-on-dark-muted">
              Our commitment to quality and excellence ensures that each product embodies the essence
              of luxury — making us a trusted name in the fragrance industry.
            </p>
            <a
              href={store.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="self-start border-b border-gold-500 pb-0.5 font-sans text-xs uppercase tracking-caps text-text-on-dark-muted"
            >
              Follow Us {store.instagram}
            </a>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

/** SEO FAQ band — sticky intro + accordion. */
export function FaqBand() {
  return (
    <Container
      as="section"
      className="grid grid-cols-[1fr_1.6fr] items-start gap-16 pt-24 max-tablet:grid-cols-1"
    >
      <Reveal>
        <div className="flex flex-col gap-3.5 sticky top-[120px] max-tablet:static">
          <SectionHeader eyebrow="Good to Know" title="Fragrance Questions, Answered" align="left" />
          <p className="m-0 max-w-[36ch] font-sans text-base text-text-muted">
            Everything about attars, authenticity, and getting the most from your fragrance.
          </p>
          <div>
            <ButtonLink variant="outline" href={ROUTES.contact}>
              Ask Us Anything
            </ButtonLink>
          </div>
        </div>
      </Reveal>
      <Reveal delay={120}>
        <Accordion items={faq} defaultOpen={0} />
      </Reveal>
    </Container>
  );
}

/** "Why Choose Amal Perfumes" — six trust badges. */
export function WhyChoose() {
  const { store } = useCatalog();
  return (
    <Container as="section" className="py-24">
      <Reveal>
        <SectionHeader eyebrow="Why Choose Amal Perfumes" title="Six Reasons to Trust Us" />
      </Reveal>
      <div className="mt-8 grid grid-cols-6 gap-2.5 max-tablet:grid-cols-3 max-mobile:grid-cols-2">
        {store.whyChoose.map((label, i) => (
          <Reveal key={label} delay={i * 60}>
            <div className="flex h-full flex-col items-center gap-2.5 rounded-sm border border-line bg-surface-card px-3.5 py-[22px] text-center">
              <Icon name={WHY_CHOOSE_ICONS[i] ?? "star"} size={20} className="text-gold-600" />
              <span className="font-sans text-2xs uppercase tracking-wide text-text-muted">{label}</span>
            </div>
          </Reveal>
        ))}
      </div>
    </Container>
  );
}
