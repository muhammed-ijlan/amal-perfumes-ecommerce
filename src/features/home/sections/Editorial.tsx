"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { Icon } from "@/components/ui/Icon";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { RemoteImage } from "@/components/media/RemoteImage";
import { Reveal } from "@/components/motion/Reveal";
import { SITE_CONTENT } from "@/data/site-content";
import { useCatalog } from "@/data/catalog-context";
import { ROUTES } from "@/constants/routes";
import { formatINR } from "@/lib/format";
import { getProduct, pickByHandles } from "@/lib/selectors";

const { layering, brandStories } = SITE_CONTENT;

/** The Art of Layering — concierge knowledge with real catalogue pairings. */
export function LayeringGuide() {
  const catalog = useCatalog();
  return (
    <Container as="section" className="pt-24">
      <Reveal>
        <SectionHeader eyebrow="The Concierge" title="The Art of Layering" />
      </Reveal>
      <div className="mt-8 grid grid-cols-3 gap-6 max-tablet:grid-cols-1">
        {layering.map((combo, i) => {
          const pair = pickByHandles(catalog, combo.handles);
          const total = pair.reduce((sum, product) => sum + product.price, 0);
          return (
            <Reveal key={combo.name} delay={i * 100}>
              <article className="flex h-full flex-col gap-4 rounded-sm border border-line bg-surface-card p-8 shadow-card">
                <div className="flex items-center">
                  {pair.map((product, j) => (
                    <Link
                      key={product.handle}
                      href={ROUTES.product(product.handle)}
                      className="relative h-20 w-16 overflow-hidden rounded-xs border border-line bg-surface-sunken shadow-card"
                      style={{ marginLeft: j > 0 ? -12 : 0, zIndex: j === 0 ? 2 : 1 } as CSSProperties}
                      aria-label={product.title}
                    >
                      {product.img ? <RemoteImage src={product.img} alt="" fill /> : null}
                    </Link>
                  ))}
                  <span className="ml-3.5 font-sans text-2xs uppercase tracking-caps text-text-accent">
                    {pair.map((product) => product.title).join(" + ")}
                  </span>
                </div>
                <h3 className="text-xl">{combo.name}</h3>
                <p className="font-sans text-sm text-text-body">{combo.how}</p>
                <p className="font-display text-base italic text-text-muted">{combo.result}</p>
                <span className="mt-auto font-sans text-xs text-text-faint">The pair · {formatINR(total)}</span>
              </article>
            </Reveal>
          );
        })}
      </div>
    </Container>
  );
}

/** Featured house stories — editorial brand band with signature bottles. */
export function HouseStories() {
  const catalog = useCatalog();
  return (
    <Container as="section" className="pt-24">
      <Reveal>
        <SectionHeader eyebrow="The Houses" title="Stories Behind the Bottles" align="left" />
      </Reveal>
      <div className="mt-8 grid grid-cols-2 gap-6 max-tablet:grid-cols-1">
        {brandStories.map((house, i) => {
          const signatures = pickByHandles(catalog, house.signatures);
          return (
            <Reveal key={house.handle} delay={(i % 2) * 110}>
              <article className="grid h-full grid-cols-[0.9fr_1.1fr] overflow-hidden rounded-sm border border-line bg-surface-card shadow-card max-mobile:grid-cols-1">
                <div className="relative min-h-[260px] bg-white max-mobile:aspect-square">
                  <RemoteImage src={house.hero} alt={`${house.name} — signature fragrance`} fill style={{ objectFit: "contain" }} />
                </div>
                <div className="flex flex-col gap-3 p-8">
                  <h3 className="text-2xl">{house.name}</h3>
                  <p className="font-sans text-sm leading-normal text-text-muted">{house.story}</p>
                  <div className="mt-1 flex flex-col gap-1.5">
                    {signatures.map((product) => (
                      <Link
                        key={product.handle}
                        href={ROUTES.product(product.handle)}
                        className="flex justify-between gap-3 border-b border-line py-[7px]"
                      >
                        <span className="font-display text-base text-text-display">{product.title}</span>
                        <span className="font-sans text-sm text-text-muted">{formatINR(product.price)}</span>
                      </Link>
                    ))}
                  </div>
                  <Link
                    href={ROUTES.collection(house.handle)}
                    className="mt-auto inline-flex items-center gap-2 self-start pt-2 font-sans text-xs font-medium uppercase tracking-caps text-text-accent"
                  >
                    Shop {house.name} <Icon name="arrowRight" size={13} />
                  </Link>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
    </Container>
  );
}

/** Final immersive CTA — full-bleed banner with scrim, closing the page.
 *  Image is Khamrah's own live collection-banner metafield, not a static
 *  site-wide banner. */
export function ImmersiveCTA() {
  const catalog = useCatalog();
  const khamrah = getProduct(catalog, "lattafa-khamrah");
  const img = khamrah?.bannerDesktop ?? khamrah?.img;

  return (
    <section className="relative mt-24 flex min-h-[380px] overflow-hidden bg-noir-950">
      {img ? <RemoteImage src={img} alt="" fill className="opacity-50" /> : null}
      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(20,16,10,0.92),rgba(20,16,10,0.35))]" />
      <Reveal className="relative m-auto w-full">
        <div className="mx-auto flex max-w-[760px] flex-col items-center gap-5 px-[clamp(1rem,4vw,3rem)] py-24 text-center">
          <span className="eyebrow eyebrow-dark">Your Signature Awaits</span>
          <h2 className="text-3xl leading-tight text-ivory-50">One Scent Can Say Everything</h2>
          <p className="font-display text-xl italic text-ivory-200">
            100% genuine · Authorised partners · Pan-India delivery
          </p>
          <div className="flex flex-wrap justify-center gap-3.5">
            <ButtonLink inverse size="lg" href={ROUTES.discover("oud")}>
              Begin With Oud
            </ButtonLink>
            <ButtonLink inverse variant="outline" size="lg" href={ROUTES.contact}>
              Ask Our Concierge
            </ButtonLink>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
