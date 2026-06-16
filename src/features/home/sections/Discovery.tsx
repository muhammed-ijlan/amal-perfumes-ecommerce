"use client";

import { useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { ProductCard } from "@/components/commerce/ProductCard";
import { Icon } from "@/components/ui/Icon";
import { RemoteImage } from "@/components/media/RemoteImage";
import { Reveal } from "@/components/motion/Reveal";
import { CATALOG } from "@/data/catalog";
import { ROUTES } from "@/constants/routes";
import { imagedFirst, productsByMatch } from "@/lib/selectors";
import type { DiscoverItem, NoteFilter, Product } from "@/types/catalog";
import styles from "./Discovery.module.css";

const { families, moods, occasions, noteFilters } = CATALOG;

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
      className={styles.discoverCard}
      style={{ "--ratio": ratio, "--label-size": labelSize } as CSSProperties}
    >
      {item.img ? (
        <RemoteImage src={item.img} alt={`${item.label} fragrances`} fill className={styles.discoverImg} />
      ) : null}
      <span className={styles.discoverScrim} />
      <span className={styles.discoverLabelWrap}>
        <span className={styles.discoverLabel}>{item.label}</span>
        <span className={styles.discoverSub}>
          {item.sub}
          <span className={styles.discoverArrow}>
            <Icon name="arrowRight" size={13} />
          </span>
        </span>
      </span>
    </Link>
  );
}

/** Horizontal scroll-snap rail of scent-family cards. */
export function FamilyExplorer() {
  return (
    <section className={styles.familySection}>
      <Container>
        <Reveal>
          <SectionHeader eyebrow="Find Your Signature" title="Explore the Fragrance Families" align="left" />
        </Reveal>
      </Container>
      <Reveal delay={120}>
        <div className={`hscroll ${styles.familyRail}`}>
          {families.map((family) => (
            <div key={family.key} className={styles.familyItem}>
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
    <Container as="section" className={styles.moodSection}>
      <Reveal>
        <div className={styles.moodHead}>
          <SectionHeader eyebrow="A Scent for Every Self" title="How Do You Want to Feel?" />
          <div className={styles.toggle} role="tablist" aria-label="Browse by mood or occasion">
            {tabs.map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                className={[styles.toggleBtn, tab === key ? styles.toggleActive : null]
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
      <div key={tab} className={styles.moodGrid}>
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
  const [active, setActive] = useState<NoteFilter>(() => noteFilters[0]!);
  const matches = useMemo(
    () => imagedFirst(productsByMatch(active.match, { includeNotes: true })).slice(0, 3),
    [active],
  );

  return (
    <section className={styles.notesBand}>
      <Container className={styles.notesInner}>
        <Reveal>
          <SectionHeader eyebrow="World of Fragrance" title="Know Your Notes" inverse />
        </Reveal>
        <div className={styles.notesLayout}>
          <Reveal delay={100}>
            <div>
              <div className={styles.notePills}>
                {noteFilters.map((note) => (
                  <button
                    key={note.key}
                    type="button"
                    className={[styles.notePill, active.key === note.key ? styles.notePillActive : null]
                      .filter(Boolean)
                      .join(" ")}
                    onClick={() => setActive(note)}
                  >
                    {note.label}
                  </button>
                ))}
              </div>
              <p className={styles.noteBlurb}>{active.blurb}</p>
              <Link href={ROUTES.discover(active.key)} className={styles.noteCta}>
                All {active.label} Fragrances <Icon name="arrowRight" size={13} />
              </Link>
            </div>
          </Reveal>
          <div className={styles.noteProducts}>
            {matches.map((product) => (
              <div key={active.key + product.handle} className={styles.noteProductCard}>
                <ProductCard product={product} compact onAdd={onAdd} />
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
