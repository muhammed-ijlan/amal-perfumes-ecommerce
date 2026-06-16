import type { CSSProperties } from "react";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { Icon } from "@/components/ui/Icon";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { RemoteImage } from "@/components/media/RemoteImage";
import { Reveal } from "@/components/motion/Reveal";
import { CATALOG } from "@/data/catalog";
import { ROUTES } from "@/constants/routes";
import { formatINR } from "@/lib/format";
import { pickByHandles } from "@/lib/selectors";
import styles from "./Editorial.module.css";

const { layering, brandStories, banners } = CATALOG;

/** The Art of Layering — concierge knowledge with real catalogue pairings. */
export function LayeringGuide() {
  return (
    <Container as="section" className={styles.section}>
      <Reveal>
        <SectionHeader eyebrow="The Concierge" title="The Art of Layering" />
      </Reveal>
      <div className={styles.layeringGrid}>
        {layering.map((combo, i) => {
          const pair = pickByHandles(combo.handles);
          const total = pair.reduce((sum, product) => sum + product.price, 0);
          return (
            <Reveal key={combo.name} delay={i * 100}>
              <article className={styles.layerCard}>
                <div className={styles.layerThumbs}>
                  {pair.map((product, j) => (
                    <Link
                      key={product.handle}
                      href={ROUTES.product(product.handle)}
                      className={styles.layerThumb}
                      style={{ marginLeft: j > 0 ? -12 : 0, zIndex: j === 0 ? 2 : 1 } as CSSProperties}
                      aria-label={product.title}
                    >
                      {product.img ? <RemoteImage src={product.img} alt="" fill /> : null}
                    </Link>
                  ))}
                  <span className={styles.layerPairNames}>
                    {pair.map((product) => product.title).join(" + ")}
                  </span>
                </div>
                <h3 className={styles.layerName}>{combo.name}</h3>
                <p className={styles.layerHow}>{combo.how}</p>
                <p className={styles.layerResult}>{combo.result}</p>
                <span className={styles.layerTotal}>The pair · {formatINR(total)}</span>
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
  return (
    <Container as="section" className={styles.section}>
      <Reveal>
        <SectionHeader eyebrow="The Houses" title="Stories Behind the Bottles" align="left" />
      </Reveal>
      <div className={styles.housesGrid}>
        {brandStories.map((house, i) => {
          const signatures = pickByHandles(house.signatures);
          return (
            <Reveal key={house.handle} delay={(i % 2) * 110}>
              <article className={styles.houseCard}>
                <div className={styles.houseImage}>
                  <RemoteImage src={house.hero} alt={`${house.name} — signature fragrance`} fill />
                </div>
                <div className={styles.houseBody}>
                  <h3 className={styles.houseName}>{house.name}</h3>
                  <p className={styles.houseStory}>{house.story}</p>
                  <div className={styles.houseSigs}>
                    {signatures.map((product) => (
                      <Link
                        key={product.handle}
                        href={ROUTES.product(product.handle)}
                        className={styles.houseSig}
                      >
                        <span className={styles.houseSigName}>{product.title}</span>
                        <span className={styles.houseSigPrice}>{formatINR(product.price)}</span>
                      </Link>
                    ))}
                  </div>
                  <Link href={ROUTES.collection(house.handle)} className={styles.houseShop}>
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

/** Final immersive CTA — full-bleed banner with scrim, closing the page. */
export function ImmersiveCTA() {
  return (
    <section className={styles.ctaBand}>
      <RemoteImage src={banners.khamrah} alt="" fill className={styles.ctaImg} />
      <div className={styles.ctaScrim} />
      <Reveal className={styles.ctaRevealWrap}>
        <div className={styles.ctaInner}>
          <span className="eyebrow eyebrow-dark">Your Signature Awaits</span>
          <h2 className={styles.ctaTitle}>One Scent Can Say Everything</h2>
          <p className={styles.ctaLine}>100% genuine · Authorised partners · Pan-India delivery</p>
          <div className={styles.ctaButtons}>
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
