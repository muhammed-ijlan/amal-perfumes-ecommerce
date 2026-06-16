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
import { CATALOG } from "@/data/catalog";
import { ROUTES } from "@/constants/routes";
import { TRUST_STRIP, WHY_CHOOSE_ICONS } from "@/constants/ui";
import type { Product } from "@/types/catalog";
import styles from "./Showcase.module.css";

const { store, brands, videos, banners, faq } = CATALOG;

/** "Premium Fragrance Houses" — partner logo grid on noir. */
export function BrandHouses() {
  return (
    <section className={styles.brandBand}>
      <Container className={styles.brandInner}>
        <Reveal>
          <SectionHeader eyebrow="Authorised Partners" title="Premium Fragrance Houses" inverse />
        </Reveal>
        <div className={styles.brandGrid}>
          {brands.map((brand, i) => (
            <Reveal key={brand.handle} delay={Math.min(i, 5) * 60}>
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
    <section className={styles.trustBand}>
      <Container className={styles.trustInner}>
        {TRUST_STRIP.map(({ icon, label }) => (
          <span key={label} className={styles.trustItem}>
            <Icon name={icon} size={18} className={styles.trustIcon} />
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
    <Container as="section" className={styles.section}>
      <Reveal>
        <SectionHeader eyebrow={eyebrow} title={title} action={action} align="left" />
      </Reveal>
      <div
        className={[styles.rail, compact ? styles.railCompact : null].filter(Boolean).join(" ")}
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
    <Container as="section" className={styles.section}>
      <Reveal>
        <Link href={href} aria-label={alt} className={styles.banner}>
          <RemoteImage src={src} alt={alt} className={styles.bannerImg} />
        </Link>
      </Reveal>
    </Container>
  );
}

/** YouTube product films on noir. */
export function ProductFilms() {
  return (
    <section className={styles.filmsBand}>
      <Container className={styles.filmsInner}>
        <Reveal>
          <SectionHeader eyebrow="From the Houses" title="Watch the Story" inverse />
        </Reveal>
        <div className={styles.filmsGrid}>
          {videos.map((video, i) => (
            <Reveal key={video.youtubeId} delay={i * 120}>
              <figure className={styles.film}>
                <div className={styles.filmFrame}>
                  <iframe
                    src={`https://www.youtube.com/embed/${video.youtubeId}?mute=1&loop=1&playlist=${video.youtubeId}`}
                    title={video.title}
                    loading="lazy"
                    allowFullScreen
                    allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                    className={styles.filmIframe}
                  />
                </div>
                <figcaption className={styles.filmCaption}>{video.title}</figcaption>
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
  const visionLede = store.vision.split(". ").slice(0, 2).join(". ") + ".";
  return (
    <section className={styles.visionBand}>
      <Container className={styles.visionInner}>
        <Reveal>
          <div className={styles.visionImage}>
            <RemoteImage src={banners.vision} alt="Inside the Amal Perfumes store, Bengaluru" />
          </div>
        </Reveal>
        <Reveal delay={150}>
          <div className={styles.visionText}>
            <span className="eyebrow eyebrow-dark">The Vision Behind Amal Perfumes</span>
            <p className={styles.visionQuote}>{visionLede}</p>
            <p className={styles.visionBody}>
              Our commitment to quality and excellence ensures that each product embodies the essence
              of luxury — making us a trusted name in the fragrance industry.
            </p>
            <a
              href={store.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className={styles.visionLink}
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
    <Container as="section" className={styles.faqSection}>
      <Reveal>
        <div className={styles.faqIntro}>
          <SectionHeader eyebrow="Good to Know" title="Fragrance Questions, Answered" align="left" />
          <p className={styles.faqText}>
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
  return (
    <Container as="section" className={styles.whySection}>
      <Reveal>
        <SectionHeader eyebrow="Why Choose Amal Perfumes" title="Six Reasons to Trust Us" />
      </Reveal>
      <div className={styles.whyGrid}>
        {store.whyChoose.map((label, i) => (
          <Reveal key={label} delay={i * 60}>
            <div className={styles.whyCard}>
              <Icon name={WHY_CHOOSE_ICONS[i] ?? "star"} size={20} className={styles.whyIcon} />
              <span className={styles.whyLabel}>{label}</span>
            </div>
          </Reveal>
        ))}
      </div>
    </Container>
  );
}
