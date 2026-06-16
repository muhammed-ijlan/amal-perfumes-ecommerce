import Link from "next/link";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { RemoteImage } from "@/components/media/RemoteImage";
import { Reveal } from "@/components/motion/Reveal";
import { Container } from "@/components/layout/Container";
import { CATALOG } from "@/data/catalog";
import { ROUTES } from "@/constants/routes";
import { formatINR } from "@/lib/format";
import { getProduct } from "@/lib/selectors";
import styles from "./Hero.module.css";

const { banners, brands } = CATALOG;
const featured = getProduct("lattafa-khamrah");

/** Cinematic full-bleed hero — slow zoom, gold rule, featured-product chip, scroll cue. */
export function Hero() {
  return (
    <section className={styles.hero} aria-label="Amal Perfumes hero">
      <picture>
        <source media="(max-width: 719px)" srcSet={banners.heroMobile} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.heroImg}
          src={banners.heroDesktop}
          alt="Amal Perfumes — authentic Arabian fragrances"
        />
      </picture>
      <div className={styles.scrimBottom} />
      <div className={styles.scrimLeft} />

      <Container className={styles.inner}>
        <Reveal distance={18}>
          <div className={styles.eyebrowRow}>
            <span className={styles.rule} />
            <span className="eyebrow eyebrow-dark">Authentic Oudh · Bakhoor · Eau de Parfum</span>
          </div>
        </Reveal>
        <Reveal delay={120} distance={26}>
          <h1 className={styles.title}>
            The Essence of Luxury, <em className={styles.titleEm}>From the Finest Houses</em>
          </h1>
        </Reveal>
        <Reveal delay={220} distance={20}>
          <p className={styles.lede}>
            100% genuine fragrances from {brands.length} authorised partner houses — delivered across
            India, cash on delivery available.
          </p>
        </Reveal>
        <Reveal delay={320} distance={20}>
          <div className={styles.ctas}>
            <ButtonLink inverse size="lg" href={ROUTES.collection("ahmed-al-maghribi")}>
              Shop Best Sellers
            </ButtonLink>
            <ButtonLink inverse variant="outline" size="lg" href={ROUTES.brands}>
              Explore the Houses
            </ButtonLink>
          </div>
        </Reveal>
      </Container>

      {featured?.img ? (
        <Reveal delay={460} className={styles.featuredWrap}>
          <Link href={ROUTES.product(featured.handle)} className={styles.featured}>
            <span className={styles.featuredThumb}>
              <RemoteImage src={featured.img} alt="" fill />
            </span>
            <span className={styles.featuredMeta}>
              <span className={styles.featuredEyebrow}>This Season</span>
              <span className={styles.featuredTitle}>
                {featured.title} · {formatINR(featured.price)}
              </span>
            </span>
          </Link>
        </Reveal>
      ) : null}

      <div className={styles.scrollCue}>
        <span className={styles.scrollCueBar} />
      </div>
    </section>
  );
}
