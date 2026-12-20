"use client";

import { useState } from "react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/layout/Container";
import { RemoteImage } from "@/components/media/RemoteImage";
import { useCatalog } from "@/data/catalog-context";
import { ROUTES } from "@/constants/routes";
import { getProduct } from "@/lib/selectors";
import type { Catalog } from "@/types/catalog";

interface Panel {
  img: string;
  eyebrow: string;
  title: string;
  line: string;
  cta: string;
  href: string;
}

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
    const img = product?.img ?? product?.bannerMobile;
    if (!product || !img) return [];
    return [{ img, eyebrow: spec.eyebrow, title: product.title, line: spec.line, cta: spec.cta, href: spec.href }];
  });
};


/** Product artwork stays square so bottles and labels remain in frame. */
export function FragranceSpotlights() {
  const catalog = useCatalog();
  const panels = buildPanels(catalog);
  if (!panels.length) return null;
  return (
    <Container as="section" className="mt-20 flex flex-wrap justify-center gap-6 max-mobile:mt-12">
      {panels.map(panel => (
        <Link key={panel.href} href={panel.href}
          className="group flex w-[calc((100%-3rem)/3)] flex-col max-mobile:w-full">
          <div className="relative aspect-square overflow-hidden rounded-lg bg-white">
            <RemoteImage src={panel.img} alt="" fill style={{ objectFit: "contain" }}
              className="motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" />
          </div>
          <span className="eyebrow mt-5">{panel.eyebrow}</span>
          <h2 className="mt-2 text-2xl">{panel.title}</h2>
          <p className="mb-4 mt-2 text-sm leading-relaxed text-text-muted">{panel.line}</p>
          <span className="mt-auto self-start border-b border-gold-500 pb-1 text-xs uppercase tracking-caps">
            {panel.cta} <span aria-hidden>→</span>
          </span>
        </Link>
      ))}
    </Container>
  );
}

interface Chapter {
  eyebrow: string;
  title: string;
  copy: string;
  img?: string;
}

const buildChapters = (catalog: Catalog): Chapter[] => [
  {
    eyebrow: "Heritage",
    title: "The Art of Oud",
    copy: "For centuries, agarwood — oud — has been the soul of Arabian perfumery. Distilled from rare resinous heartwood, it carries smoke, depth and ceremony in a single drop.",
    img: getProduct(catalog, "ahmed-al-maghribi-oud-lavender")?.img ?? undefined,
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
  },
];


export function OudChapters() {
  const catalog = useCatalog();
  const chapters = buildChapters(catalog);
  const [active, setActive] = useState(0);
  return (
    <section aria-label="Oud guide" className="mt-20 border-y border-line bg-surface-sunken max-mobile:mt-12">
      <Container className="grid grid-cols-2 items-center gap-12 py-14 max-mobile:grid-cols-1 max-mobile:gap-6 max-mobile:py-8">
        <div className="relative mx-auto aspect-square w-full max-w-[420px] overflow-hidden rounded-lg bg-white max-mobile:max-w-[260px]">
          {chapters.map((chapter, i) => (
            <RemoteImage key={chapter.title} src={chapter.img || catalog.banners.oudLavender}
              alt="" fill style={{ objectFit: "contain", opacity: active === i ? 1 : 0 }}
              className="motion-safe:transition-opacity motion-safe:duration-300" />
          ))}
        </div>
        <div>
          <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Choose an oud chapter">
            {chapters.map((chapter, i) => (
              <button key={chapter.title} type="button" aria-pressed={active === i}
                onClick={() => setActive(i)}
                className="min-h-11 rounded-full border border-line-strong px-4 text-sm aria-pressed:border-[#805923] aria-pressed:bg-[#805923] aria-pressed:text-white max-mobile:px-3 max-mobile:text-xs">
                {chapter.eyebrow}
              </button>
            ))}
          </div>
          <div className="grid" aria-live="polite">
            {chapters.map((chapter, i) => (
              <div key={chapter.title} className="col-start-1 row-start-1" style={{ visibility: active === i ? "visible" : "hidden" }}>
                <h2 className="text-3xl max-mobile:text-2xl">{chapter.title}</h2>
                <p className="mt-4 max-w-[45ch] font-display text-xl leading-relaxed max-mobile:text-lg">{chapter.copy}</p>
              </div>
            ))}
          </div>
          <ButtonLink className="mt-6" variant="outline" href={ROUTES.discover("oud")}>Explore the Oud Collection</ButtonLink>
        </div>
      </Container>
    </section>
  );
}
