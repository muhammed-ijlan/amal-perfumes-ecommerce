"use client";

import { useMemo, useRef } from "react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { RemoteImage } from "@/components/media/RemoteImage";
import { SITE_CONTENT } from "@/data/site-content";
import { useCatalog } from "@/data/catalog-context";
import { ROUTES } from "@/constants/routes";
import { getProduct } from "@/lib/selectors";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { useScrollProgress } from "@/lib/hooks/useScrollProgress";
import type { Catalog } from "@/types/catalog";

const { banners } = SITE_CONTENT;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

interface Panel {
  img: string;
  eyebrow: string;
  title: string;
  line: string;
  cta: string;
  href: string;
}

/** Each panel is a specific product's own promotional image (the store's
 *  `custom.dynamic_collection_banner_desktop` metafield) — live, not a
 *  site-wide static banner. Falls back to the product's card image, then
 *  drops the panel entirely, if a product or its banner is unavailable. */
const buildPanels = (catalog: Catalog): Panel[] => {
  const specs: Array<{
    handle: string;
    eyebrow: string;
    line: string;
    cta: string;
    href: string;
  }> = [
    {
      handle: "ahmed-al-maghribi-oud-lavender",
      eyebrow: "Ahmed Al Maghribi",
      line: "Calm and strength in balance — soothing lavender with deep, resinous oud.",
      cta: "Shop the House",
      href: ROUTES.collection("ahmed-al-maghribi"),
    },
    {
      handle: "lattafa-asad-bourbon",
      eyebrow: "Lattafa",
      line: "Pink pepper and mirabelle plum over cacao, bourbon vanilla and amber.",
      cta: "Shop Lattafa",
      href: ROUTES.collection("lattafa-collection"),
    },
    {
      handle: "lattafa-khamrah",
      eyebrow: "Lattafa",
      line: "Warm. Spicy. Indulgent.",
      cta: "Discover Khamrah",
      href: ROUTES.product("lattafa-khamrah"),
    },
  ];

  return specs.flatMap((spec) => {
    const product = getProduct(catalog, spec.handle);
    const img = product?.bannerDesktop ?? product?.img;
    if (!product || !img) return [];
    return [{ img, eyebrow: spec.eyebrow, title: product.title, line: spec.line, cta: spec.cta, href: spec.href }];
  });
};

function Caption({ panel, visible }: { panel: Panel; visible: number }) {
  return (
    <div
      className="absolute inset-x-0 bottom-0 mx-auto flex max-w-[1320px] flex-col items-start gap-3.5 px-[clamp(1rem,4vw,3rem)] pb-[clamp(48px,9vh,96px)]"
      style={{ opacity: visible, transform: `translateY(${(1 - visible) * 24}px)` }}
    >
      <span className="flex items-center gap-3.5">
        <span className="h-px w-10 bg-gold-500" />
        <span className="eyebrow eyebrow-dark">{panel.eyebrow}</span>
      </span>
      <h3 className="m-0 text-[length:clamp(2rem,5vw,3.75rem)] leading-tight text-ivory-50">{panel.title}</h3>
      <p className="m-0 max-w-[38ch] font-display text-[length:clamp(1rem,2vw,1.5rem)] italic text-ivory-200">
        {panel.line}
      </p>
      <ButtonLink inverse href={panel.href} className="mt-1.5">
        {panel.cta}
      </ButtonLink>
    </div>
  );
}

/** Pinned scroll-driven panels — each full-bleed panel slides up over the last. */
export function ScrollStory() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const progress = useScrollProgress(ref, reduced);
  const catalog = useCatalog();
  const panels = useMemo(() => buildPanels(catalog), [catalog]);
  const n = panels.length;

  if (reduced) {
    return (
      <section className="mt-24">
        {panels.map((panel) => (
          <div key={panel.title} className="relative min-h-[70vh] overflow-hidden bg-noir-950">
            <RemoteImage src={panel.img} alt={panel.title} fill className="opacity-80" />
            <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(20,16,10,0.85),rgba(20,16,10,0.15)_55%,rgba(20,16,10,0.25))]" />
            <Caption panel={panel} visible={1} />
          </div>
        ))}
      </section>
    );
  }

  const seg = progress * (n - 1);

  return (
    <section ref={ref} className="relative mt-24" style={{ height: `${n * 100}vh` }}>
      <div className="sticky top-0 h-screen overflow-hidden bg-noir-950">
        {panels.map((panel, i) => {
          const t = i === 0 ? 1 : clamp01(seg - (i - 1));
          const covered = i < n - 1 ? clamp01(seg - i) : 0;
          return (
            <div
              key={panel.title}
              aria-hidden={t === 0}
              className="absolute inset-0"
              style={{
                zIndex: i,
                transform: `translateY(${(1 - t) * 100}%)`,
                boxShadow: t > 0 && t < 1 ? "0 -24px 80px rgba(20, 16, 10, 0.55)" : "none",
                visibility: t === 0 ? "hidden" : "visible",
              }}
            >
              <RemoteImage
                src={panel.img}
                alt={panel.title}
                fill
                className="[will-change:transform]"
                style={{
                  opacity: 0.85,
                  transform: `scale(${1 + 0.08 * (1 - t)})`,
                  filter: `brightness(${1 - 0.5 * covered})`,
                }}
              />
              <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(20,16,10,0.85),rgba(20,16,10,0.15)_55%,rgba(20,16,10,0.25))]" />
              <Caption panel={panel} visible={clamp01(t * 1.6 - 0.4) * (1 - covered)} />
            </div>
          );
        })}

        <div className="absolute right-[clamp(14px,2.5vw,36px)] top-1/2 z-50 flex -translate-y-1/2 flex-col gap-2.5">
          {panels.map((panel, i) => (
            <span
              key={panel.title}
              className={[
                "h-1.5 w-1.5 rounded-[3px] bg-[rgba(251,247,239,0.4)] transition-[height_280ms_var(--ease-luxe),background_280ms_var(--ease-luxe)]",
                Math.round(seg) === i ? "h-[22px] bg-gold-400" : null,
              ]
                .filter(Boolean)
                .join(" ")}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

interface Chapter {
  eyebrow: string;
  title: string;
  copy: string;
  img?: string;
  cta?: string;
  href?: string;
}

const buildChapters = (catalog: Catalog): Chapter[] => [
  {
    eyebrow: "Heritage",
    title: "The Art of Oud",
    copy: "For centuries, agarwood — oud — has been the soul of Arabian perfumery. Distilled from rare resinous heartwood, it carries smoke, depth and ceremony in a single drop.",
    img: banners.ahmedAlMaghribi,
  },
  {
    eyebrow: "Attar & Oudh",
    title: "Oil, Not Alcohol",
    copy: "True attars are oil-based and alcohol-free — a richer, longer-lasting aroma that sits close to the skin. A small touch on the pulse points is all it takes.",
    img: getProduct(catalog, "kiswa-attar")?.img ?? undefined,
  },
  {
    eyebrow: "The Collection",
    title: "Oud, Uncompromised",
    copy: "From pure attar oils to modern Eau de Parfum, every oud in our collection comes sealed from authorised partners — the tradition, uncompromised.",
    img: getProduct(catalog, "lattafa-ameer-al-oudh")?.img ?? undefined,
    cta: "Explore the Oud Collection",
    href: ROUTES.discover("oud"),
  },
];

function ChapterText({ chapter, visible, pinned }: { chapter: Chapter; visible: number; pinned: boolean }) {
  return (
    <div
      className="flex flex-col justify-center gap-[18px]"
      style={{
        position: pinned ? "absolute" : "static",
        inset: pinned ? 0 : undefined,
        opacity: visible,
        transform: `translateY(${(1 - visible) * 22}px)`,
        pointerEvents: visible > 0.5 ? "auto" : "none",
      }}
    >
      <span className="flex items-center gap-3.5">
        <span className="h-px w-10 bg-gold-500" />
        <span className="eyebrow eyebrow-dark">{chapter.eyebrow}</span>
      </span>
      <h2 className="m-0 max-w-[16ch] text-3xl leading-tight text-ivory-50 max-mobile:text-2xl">
        {chapter.title}
      </h2>
      <p className="m-0 max-w-[42ch] font-display text-xl leading-[1.5] text-ivory-100 max-mobile:text-lg">
        {chapter.copy}
      </p>
      {chapter.cta && chapter.href ? (
        <div>
          <ButtonLink inverse variant="outline" href={chapter.href}>
            {chapter.cta}
          </ButtonLink>
        </div>
      ) : null}
    </div>
  );
}

/** Pinned chapter story for "The Art of Oud" — text + image crossfade on scroll. */
export function OudChapters() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const progress = useScrollProgress(ref, reduced);
  const catalog = useCatalog();
  const chapters = useMemo(() => buildChapters(catalog), [catalog]);
  const n = chapters.length;

  if (reduced) {
    return (
      <section className="mt-24 bg-surface-inverse">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-16 px-[clamp(1rem,4vw,3rem)] py-24">
          {chapters.map((chapter) => (
            <ChapterText key={chapter.title} chapter={chapter} visible={1} pinned={false} />
          ))}
        </div>
      </section>
    );
  }

  const seg = progress * (n - 1);

  return (
    <section ref={ref} className="relative mt-24 bg-surface-inverse" style={{ height: `${n * 100}vh` }}>
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="mx-auto grid h-full max-w-[1320px] grid-cols-[1.05fr_1fr] items-center gap-16 px-[clamp(1rem,4vw,3rem)] max-mobile:grid-cols-1 max-mobile:grid-rows-[auto_auto] max-mobile:content-center max-mobile:gap-6">
          <div className="relative h-[60vh] max-mobile:order-2 max-mobile:h-[46vh]">
            {chapters.map((chapter, i) => (
              <ChapterText
                key={chapter.title}
                chapter={chapter}
                visible={clamp01(1 - Math.abs(seg - i) * 1.7)}
                pinned
              />
            ))}
          </div>
          <div className="relative h-[66vh] max-mobile:order-1 max-mobile:h-[38vh]">
            {chapters.map((chapter, i) => {
              const visible = clamp01(1 - Math.abs(seg - i) * 1.7);
              return chapter.img ? (
                <div
                  key={chapter.title}
                  className="absolute inset-0 overflow-hidden rounded-sm border border-line-on-dark"
                  style={{ opacity: visible }}
                >
                  <RemoteImage
                    src={chapter.img}
                    alt={chapter.title}
                    fill
                    style={{ transform: `scale(${1.1 - 0.1 * visible})` }}
                  />
                </div>
              ) : null;
            })}
          </div>
        </div>
        <div className="absolute bottom-7 left-[clamp(1rem,4vw,3rem)] font-sans text-2xs tracking-caps text-text-on-dark-muted">
          {String(Math.min(n, Math.round(seg) + 1)).padStart(2, "0")} / {String(n).padStart(2, "0")}
        </div>
      </div>
    </section>
  );
}
