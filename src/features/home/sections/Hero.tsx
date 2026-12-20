"use client";

import Link from "next/link";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { RemoteImage } from "@/components/media/RemoteImage";
import { Reveal } from "@/components/motion/Reveal";
import { Container } from "@/components/layout/Container";

import { useCatalog } from "@/data/catalog-context";
import { ROUTES } from "@/constants/routes";
import { formatINR } from "@/lib/format";
import { getProduct } from "@/lib/selectors";



/** Cinematic full-bleed hero — slow zoom, gold rule, featured-product chip, scroll cue. */
export function Hero() {
  const catalog = useCatalog();
  const { banners, store } = catalog;
  const featured = getProduct(catalog, "lattafa-khamrah");

  return (
    <section
      className="relative flex min-h-[clamp(500px,38vw,670px)] overflow-hidden bg-noir-950 max-mobile:flex-col"
      aria-label="Amal Perfumes hero"
    >
      <picture className="absolute inset-0 max-mobile:relative max-mobile:aspect-[1000/622] max-mobile:w-full max-mobile:overflow-hidden">
        <source media="(max-width: 719px)" srcSet={banners.heroMobile} />
        <img
          className="absolute inset-0 h-full w-full object-cover object-[center_72%] opacity-80 motion-safe:animate-hero-zoom max-mobile:object-contain max-mobile:object-center max-mobile:animate-none"
          fetchPriority="high"
          src={banners.heroDesktop}
          alt="Amal Perfumes — authentic Arabian fragrances"
        />
      </picture>
      <div className="absolute inset-0 max-mobile:hidden bg-[linear-gradient(to_top,rgba(20,16,10,0.92)_0%,rgba(20,16,10,0.35)_45%,rgba(20,16,10,0.3)_100%)]" />
      <div className="absolute inset-0 max-mobile:hidden bg-[linear-gradient(100deg,rgba(20,16,10,0.75)_0%,rgba(20,16,10,0.2)_55%,transparent_80%)]" />

      <Container className="relative flex flex-col justify-end gap-5 pt-24 pb-[88px] max-mobile:pt-7 max-mobile:pb-12 max-mobile:gap-3">
        <Reveal distance={18}>
          <div className="flex items-center gap-4">
            <span className="h-px w-12 shrink-0 bg-gold-500" />
            <span className="eyebrow eyebrow-dark">Authentic Oudh · Bakhoor · Eau de Parfum</span>
          </div>
        </Reveal>
        <Reveal delay={120} distance={26}>
          <h1 className="max-w-[15ch] text-5xl leading-tight text-ivory-50 max-mobile:text-3xl">
            {store.heroHeading || <>The Essence of Luxury, <em className="italic text-gold-200">From the Finest Houses</em></>}
          </h1>
        </Reveal>
        <Reveal delay={220} distance={20}>
          <p className="max-w-[44ch] font-sans text-lg font-light text-ivory-200 max-mobile:text-sm">
            {store.heroDescription || `Authentic fragrances from ${catalog.brands.length} perfume houses. Pan-India delivery with partial COD available.`}
          </p>
        </Reveal>
        <Reveal delay={320} distance={20}>
          <div className="mt-2 flex flex-wrap items-center gap-3.5">
            <ButtonLink inverse size="lg" href="#best-sellers">
              Shop Best Sellers
            </ButtonLink>
            <ButtonLink inverse variant="outline" size="lg" href={ROUTES.brands}>
              Explore the Houses
            </ButtonLink>
          </div>
        </Reveal>
      </Container>

      {featured?.img ? (
        <Reveal
          delay={460}
          className="absolute bottom-[88px] right-[clamp(1rem,4vw,3rem)] max-tablet:hidden"
        >
          <Link
            href={ROUTES.product(featured.handle)}
            className="flex items-center gap-3.5 rounded-sm border border-line-on-dark bg-[rgba(27,21,13,0.55)] py-3 pl-3 pr-[18px] text-left backdrop-blur-md transition-[border-color_280ms_var(--ease-luxe)] hover:border-gold-500"
          >
            <span className="relative size-16 shrink-0 overflow-hidden rounded-xs bg-noir-800">
              <RemoteImage src={featured.img} alt="" fill />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="font-sans text-2xs uppercase tracking-caps text-gold-300">This Season</span>
              <span className="font-display text-lg text-ivory-50">
                {featured.title} · {formatINR(featured.price)}
              </span>
            </span>
          </Link>
        </Reveal>
      ) : null}

      <div className="absolute bottom-3.5 max-mobile:hidden left-1/2 flex -translate-x-1/2 flex-col items-center gap-1.5">
        <span className="block h-[34px] w-px bg-gold-400 motion-safe:animate-scroll-cue" />
      </div>
    </section>
  );
}
