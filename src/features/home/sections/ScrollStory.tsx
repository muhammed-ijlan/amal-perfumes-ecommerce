"use client";

import { useRef } from "react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { RemoteImage } from "@/components/media/RemoteImage";
import { CATALOG } from "@/data/catalog";
import { ROUTES } from "@/constants/routes";
import { getProduct } from "@/lib/selectors";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { useScrollProgress } from "@/lib/hooks/useScrollProgress";
import { useViewport } from "@/lib/hooks/useViewport";
import styles from "./ScrollStory.module.css";

const { banners } = CATALOG;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

interface Panel {
  img: string;
  eyebrow: string;
  title: string;
  line: string;
  cta: string;
  href: string;
}

const PANELS: Panel[] = [
  {
    img: banners.oudLavender,
    eyebrow: "Ahmed Al Maghribi",
    title: "Oud Lavender",
    line: "Calm and strength in balance — soothing lavender with deep, resinous oud.",
    cta: "Shop the House",
    href: ROUTES.collection("ahmed-al-maghribi"),
  },
  {
    img: banners.asadBourbon,
    eyebrow: "Lattafa",
    title: "Asad Bourbon",
    line: "Pink pepper and mirabelle plum over cacao, bourbon vanilla and amber.",
    cta: "Shop Lattafa",
    href: ROUTES.collection("lattafa-collection"),
  },
  {
    img: banners.khamrah,
    eyebrow: "Lattafa",
    title: "Khamrah",
    line: "Warm. Spicy. Indulgent.",
    cta: "Discover Khamrah",
    href: ROUTES.product("lattafa-khamrah"),
  },
];

function Caption({ panel, visible }: { panel: Panel; visible: number }) {
  return (
    <div
      className={styles.caption}
      style={{ opacity: visible, transform: `translateY(${(1 - visible) * 24}px)` }}
    >
      <span className={styles.captionEyebrowRow}>
        <span className={styles.captionRule} />
        <span className="eyebrow eyebrow-dark">{panel.eyebrow}</span>
      </span>
      <h3 className={styles.captionTitle}>{panel.title}</h3>
      <p className={styles.captionLine}>{panel.line}</p>
      <ButtonLink inverse href={panel.href} className={styles.captionCta}>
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
  const n = PANELS.length;

  if (reduced) {
    return (
      <section className={styles.stacked}>
        {PANELS.map((panel) => (
          <div key={panel.title} className={styles.stackPanel}>
            <RemoteImage src={panel.img} alt={panel.title} fill className={styles.stackImg} />
            <div className={styles.panelScrim} />
            <Caption panel={panel} visible={1} />
          </div>
        ))}
      </section>
    );
  }

  const seg = progress * (n - 1);

  return (
    <section ref={ref} className={styles.scrollSection} style={{ height: `${n * 100}vh` }}>
      <div className={styles.stage}>
        {PANELS.map((panel, i) => {
          const t = i === 0 ? 1 : clamp01(seg - (i - 1));
          const covered = i < n - 1 ? clamp01(seg - i) : 0;
          return (
            <div
              key={panel.title}
              aria-hidden={t === 0}
              className={styles.panel}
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
                className={styles.panelImg}
                style={{
                  opacity: 0.85,
                  transform: `scale(${1 + 0.08 * (1 - t)})`,
                  filter: `brightness(${1 - 0.5 * covered})`,
                }}
              />
              <div className={styles.panelScrim} />
              <Caption panel={panel} visible={clamp01(t * 1.6 - 0.4) * (1 - covered)} />
            </div>
          );
        })}

        <div className={styles.dots}>
          {PANELS.map((panel, i) => (
            <span
              key={panel.title}
              className={[styles.dot, Math.round(seg) === i ? styles.dotActive : null]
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

const CHAPTERS: Chapter[] = [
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
    img: getProduct("kiswa-attar")?.img ?? undefined,
  },
  {
    eyebrow: "The Collection",
    title: "Oud, Uncompromised",
    copy: "From pure attar oils to modern Eau de Parfum, every oud in our collection comes sealed from authorised partners — the tradition, uncompromised.",
    img: getProduct("lattafa-ameer-al-oudh")?.img ?? undefined,
    cta: "Explore the Oud Collection",
    href: ROUTES.discover("oud"),
  },
];

function ChapterText({ chapter, visible, pinned }: { chapter: Chapter; visible: number; pinned: boolean }) {
  return (
    <div
      className={styles.chapterText}
      style={{
        position: pinned ? "absolute" : "static",
        inset: pinned ? 0 : undefined,
        opacity: visible,
        transform: `translateY(${(1 - visible) * 22}px)`,
        pointerEvents: visible > 0.5 ? "auto" : "none",
      }}
    >
      <span className={styles.captionEyebrowRow}>
        <span className={styles.captionRule} />
        <span className="eyebrow eyebrow-dark">{chapter.eyebrow}</span>
      </span>
      <h2 className={styles.chapterTitle}>{chapter.title}</h2>
      <p className={styles.chapterCopy}>{chapter.copy}</p>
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
  const { isMobile } = useViewport();
  const progress = useScrollProgress(ref, reduced);
  const n = CHAPTERS.length;

  if (reduced) {
    return (
      <section className={styles.chaptersStackedBand}>
        <div className={styles.chaptersStacked}>
          {CHAPTERS.map((chapter) => (
            <ChapterText key={chapter.title} chapter={chapter} visible={1} pinned={false} />
          ))}
        </div>
      </section>
    );
  }

  const seg = progress * (n - 1);

  return (
    <section ref={ref} className={styles.chaptersSection} style={{ height: `${n * 100}vh` }}>
      <div className={styles.chaptersStage}>
        <div className={styles.chaptersGrid}>
          <div className={styles.chaptersTextCol}>
            {CHAPTERS.map((chapter, i) => (
              <ChapterText
                key={chapter.title}
                chapter={chapter}
                visible={clamp01(1 - Math.abs(seg - i) * 1.7)}
                pinned
              />
            ))}
          </div>
          <div className={styles.chaptersImageCol}>
            {CHAPTERS.map((chapter, i) => {
              const visible = clamp01(1 - Math.abs(seg - i) * 1.7);
              return chapter.img ? (
                <div key={chapter.title} className={styles.chapterImage} style={{ opacity: visible }}>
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
        <div className={styles.chapterCounter}>
          {String(Math.min(n, Math.round(seg) + 1)).padStart(2, "0")} / {String(n).padStart(2, "0")}
        </div>
      </div>
    </section>
  );
}
