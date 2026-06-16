import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { Container } from "@/components/layout/Container";
import { RemoteImage } from "@/components/media/RemoteImage";
import { Reveal } from "@/components/motion/Reveal";
import { CATALOG } from "@/data/catalog";
import { ROUTES } from "@/constants/routes";
import { formatINR } from "@/lib/format";
import { imagedFirst, productsByBrand } from "@/lib/selectors";
import type { Brand, Product } from "@/types/catalog";
import styles from "./BrandsView.module.css";

const { brands, brandStories } = CATALOG;
const storyByHandle = new Map(brandStories.map((story) => [story.handle, story]));

interface House extends Brand {
  count: number;
  inStock: number;
  min: number | null;
  max: number | null;
  picks: Product[];
  story: string | null;
  hero: string | null;
}

function enrich(brand: Brand): House {
  const items = productsByBrand(brand.name);
  const prices = items.map((p) => p.price);
  const picks = imagedFirst(items).slice(0, 3);
  const story = storyByHandle.get(brand.handle);
  return {
    ...brand,
    count: items.length,
    inStock: items.filter((p) => !p.soldOut).length,
    min: prices.length ? Math.min(...prices) : null,
    max: prices.length ? Math.max(...prices) : null,
    picks,
    story: story?.story ?? null,
    hero: story?.hero ?? picks[0]?.img ?? null,
  };
}

const houses = brands.map(enrich).sort((a, b) => b.count - a.count);

/** Brands index — every authorised house with facts from the catalogue. */
export function BrandsView() {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <Container className={styles.heroInner}>
          <nav className={styles.breadcrumb}>
            <Link href={ROUTES.home}>Home</Link>
            <span>/</span>
            <span className={styles.crumbAccent}>Brands</span>
          </nav>
          <h1 className={styles.title}>The Houses We Carry</h1>
          <p className={styles.lede}>
            {brands.length} authorised fragrance houses — every bottle 100% genuine, sourced directly
            from brand partners.
          </p>
        </Container>
      </section>

      <Container as="section" className={styles.grid}>
        {houses.map((house, i) => (
          <Reveal key={house.handle} delay={(i % 2) * 90}>
            <HouseCard house={house} />
          </Reveal>
        ))}
      </Container>
    </main>
  );
}

function HouseCard({ house }: { house: House }) {
  const priceRange =
    house.min !== null
      ? `${formatINR(house.min)}${house.max !== null && house.max !== house.min ? ` – ${formatINR(house.max)}` : ""}`
      : null;

  return (
    <article className={styles.card}>
      <Link href={ROUTES.collection(house.handle)} className={styles.logoPanel} aria-label={`Shop ${house.name}`}>
        {house.hero ? <RemoteImage src={house.hero} alt="" fill className={styles.cardHero} /> : null}
        <span className={styles.cardScrim} />
        <RemoteImage src={house.logo} alt={`${house.name} logo`} className={styles.cardLogo} />
      </Link>

      <div className={styles.details}>
        <div className={styles.detailHead}>
          <h2 className={styles.cardName}>{house.name}</h2>
          <span className={styles.cardCount}>
            {house.count} fragrance{house.count === 1 ? "" : "s"}
          </span>
        </div>
        {house.story ? <p className={styles.cardStory}>{house.story}</p> : null}
        {priceRange ? (
          <span className={styles.cardPrice}>
            {priceRange}
            <span className={styles.cardStock}> · {house.inStock} in stock</span>
          </span>
        ) : null}
        {house.picks.length ? (
          <div className={styles.chips}>
            {house.picks.map((product) => (
              <Link key={product.handle} href={ROUTES.product(product.handle)} className={styles.chip}>
                {product.title}
              </Link>
            ))}
          </div>
        ) : null}
        <Link href={ROUTES.collection(house.handle)} className={styles.explore}>
          Explore the House <Icon name="arrowRight" size={13} />
        </Link>
      </div>
    </article>
  );
}
