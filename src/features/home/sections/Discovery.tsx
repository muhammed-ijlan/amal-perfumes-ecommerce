"use client";

import { useMemo, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { ProductCard } from "@/components/commerce/ProductCard";
import { Icon } from "@/components/ui/Icon";
import { RemoteImage } from "@/components/media/RemoteImage";
import { Reveal } from "@/components/motion/Reveal";
import { SITE_CONTENT } from "@/data/site-content";
import { useCatalog } from "@/data/catalog-context";
import { ROUTES } from "@/constants/routes";
import { imagedFirst, productsByMatch } from "@/lib/selectors";
import type { DiscoverItem, NoteFilter, Product } from "@/types/catalog";

const { families, moods, occasions, noteFilters } = SITE_CONTENT;

interface DiscoverCardProps {
  item: DiscoverItem;
  ratio?: string;
  labelSize?: string;
}

/** Image card with noir scrim + gold label, shared across discovery bands. */
function DiscoverCard({ item, ratio = "3 / 4", labelSize = "var(--text-xl)" }: DiscoverCardProps) {
  return (
    <Link
      href={ROUTES.discover(item.key)}
      className="group relative block aspect-[var(--ratio,3/4)] overflow-hidden rounded-sm border border-line bg-noir-900 transition-[border-color_280ms_var(--ease-luxe)] hover:border-gold-500"
      style={{ "--ratio": ratio, "--label-size": labelSize } as CSSProperties}
    >
      {item.img ? (
        <RemoteImage
          src={item.img}
          alt={`${item.label} fragrances`}
          fill
          className="opacity-80 transition-[transform_600ms_var(--ease-luxe)] group-hover:scale-105"
        />
      ) : null}
      <span className="absolute inset-0 bg-[linear-gradient(to_top,rgba(20,16,10,0.9),rgba(20,16,10,0.05)_55%)]" />
      <span className="absolute bottom-4 left-[18px] right-[18px] flex flex-col gap-1">
        <span className="font-display text-[length:var(--label-size,var(--text-xl))] font-medium text-ivory-50">
          {item.label}
        </span>
        <span className="flex items-center gap-2 font-sans text-2xs uppercase tracking-caps text-gold-300">
          {item.sub}
          <span className="inline-flex -translate-x-1.5 opacity-0 transition-[opacity_280ms_var(--ease-luxe),transform_280ms_var(--ease-luxe)] group-hover:translate-x-0 group-hover:opacity-100">
            <Icon name="arrowRight" size={13} />
          </span>
        </span>
      </span>
    </Link>
  );
}

/** Horizontal scroll-snap rail of scent-family cards. */
export function FamilyExplorer() {
  const rail = useRef<HTMLDivElement>(null);
  const move = (direction: number) => {
    const list = rail.current;
    if (!list) return;
    const step = (list.children[1] as HTMLElement)?.offsetLeft - (list.children[0] as HTMLElement)?.offsetLeft;
    if (step) list.scrollBy({
      left: direction * step,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };
  return (
    <section className="pt-24">
      <Container>
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeader eyebrow="Find Your Signature" title="Explore the Fragrance Families" align="left" />
            <div className="flex gap-2">
              {[-1, 1].map(direction => (
                <button key={direction} type="button" onClick={() => move(direction)}
                  aria-label={direction < 0 ? "Previous fragrance family" : "Next fragrance family"}
                  className="grid size-11 place-items-center rounded-full border border-line-strong hover:border-gold-500">
                  <span className={direction < 0 ? "rotate-180" : ""}><Icon name="arrowRight" size={18} /></span>
                </button>
              ))}
            </div>
          </div>
        </Reveal>
      </Container>
      <Reveal delay={120}>
        <div ref={rail} className="hscroll mx-auto flex max-w-[1320px] gap-4 overflow-x-auto pb-2 pl-[clamp(1rem,4vw,3rem)] pr-[clamp(1rem,4vw,3rem)] pt-8 [scroll-snap-type:x_proximity] [scroll-padding-inline:clamp(1rem,4vw,3rem)]">
          {families.map((family) => (
            <div key={family.key} className="w-[240px] shrink-0 [scroll-snap-align:start]">
              <DiscoverCard item={family} />
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

/** Tabbed "By Mood / By Occasion" curated grid. */
export function MoodOccasion() {
  const [tab, setTab] = useState<"mood" | "occasion">("mood");
  const items = tab === "mood" ? moods : occasions;
  const tabs = [
    ["mood", "By Mood"],
    ["occasion", "By Occasion"],
  ] as const;

  return (
    <Container as="section" className="pt-24">
      <Reveal>
        <div className="flex flex-col items-center gap-[18px]">
          <SectionHeader eyebrow="A Scent for Every Self" title="How Do You Want to Feel?" />
          <div
            className="inline-flex rounded-pill border border-line-strong p-[3px]"
            role="tablist"
            aria-label="Browse by mood or occasion"
          >
            {tabs.map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                className={[
                  "cursor-pointer rounded-pill border-0 bg-transparent px-[26px] py-[9px] font-sans text-xs font-medium uppercase tracking-caps text-text-muted transition-[background_160ms_var(--ease-luxe),color_160ms_var(--ease-luxe)]",
                  tab === key ? "bg-noir-900 text-gold-200" : null,
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => setTab(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </Reveal>
      <div key={tab} className="mt-8 grid grid-cols-6 gap-4 max-tablet:grid-cols-3 max-mobile:grid-cols-2">
        {items.map((item, i) => (
          <Reveal key={item.key} delay={i * 60} distance={18}>
            <DiscoverCard item={item} ratio="3 / 4.2" labelSize="var(--text-lg)" />
          </Reveal>
        ))}
      </div>
    </Container>
  );
}

/** Interactive note explorer — typographic note rail + live product proof. */
export function NotesExplorer({ onAdd }: { onAdd: (product: Product) => void }) {
  const catalog = useCatalog();
  const [active, setActive] = useState<NoteFilter>(() => noteFilters[0]!);
  const matches = useMemo(
    () => imagedFirst(productsByMatch(catalog, active.match, { includeNotes: true })).slice(0, 3),
    [catalog, active],
  );

  return (
    <section className="mt-24 bg-surface-inverse">
      <Container className="py-24">
        <Reveal>
          <SectionHeader eyebrow="World of Fragrance" title="Know Your Notes" inverse />
        </Reveal>
        <div className="mt-12 grid grid-cols-[0.9fr_1.4fr] items-start gap-16 max-tablet:grid-cols-1 max-tablet:gap-8">
          <Reveal delay={100}>
            <div>
              <div className="flex flex-wrap gap-2.5">
                {noteFilters.map((note) => (
                  <button
                    key={note.key}
                    type="button"
                    className={[
                      "cursor-pointer rounded-pill border border-line-on-dark bg-transparent px-[22px] py-3 font-display text-lg text-ivory-100 transition-[background_160ms_var(--ease-luxe),color_160ms_var(--ease-luxe),border-color_160ms_var(--ease-luxe)]",
                      active.key === note.key ? "border-gold-500 bg-gold-500 text-noir-950" : null,
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onClick={() => setActive(note)}
                  >
                    {note.label}
                  </button>
                ))}
              </div>
              <p className="mt-7 max-w-[34ch] font-display text-xl leading-[1.5] text-ivory-100">
                {active.blurb}
              </p>
              <Link
                href={ROUTES.discover(active.key)}
                className="mt-[18px] inline-flex items-center gap-2 border-b border-gold-500 pb-[3px] font-sans text-xs font-medium uppercase tracking-caps text-gold-300"
              >
                All {active.label} Fragrances <Icon name="arrowRight" size={13} />
              </Link>
            </div>
          </Reveal>
          <div className="grid grid-cols-3 gap-4 max-mobile:grid-cols-2">
            {matches.map((product) => (
              <div
                key={active.key + product.handle}
                className="rounded-sm bg-surface-page p-3.5 max-mobile:[&:nth-child(3)]:hidden"
              >
                <ProductCard product={product} compact onAdd={onAdd} />
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
