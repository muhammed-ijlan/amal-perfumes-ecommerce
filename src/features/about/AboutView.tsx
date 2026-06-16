import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { RemoteImage } from "@/components/media/RemoteImage";
import { Reveal } from "@/components/motion/Reveal";
import { WhyChoose } from "@/features/home/sections/Showcase";
import { ImmersiveCTA } from "@/features/home/sections/Editorial";
import { CATALOG } from "@/data/catalog";
import { ROUTES } from "@/constants/routes";
import styles from "./AboutView.module.css";

const { store, banners, brands, products } = CATALOG;

const sentences = store.vision.split(". ");
const visionLead = (sentences[0] ?? store.vision).replace(/\.?$/, ".");
const visionBody = sentences.slice(1).join(". ");

const STATS: ReadonlyArray<{ num: string; label: string }> = [
  { num: String(brands.length), label: "Authorised Houses" },
  { num: `${products.length}+`, label: "Fragrances Curated" },
  { num: "100%", label: "Genuine & Authentic" },
  { num: "Pan-India", label: "Delivery & COD" },
];

const VALUES: ReadonlyArray<{ icon: IconName; title: string; text: string }> = [
  {
    icon: "star",
    title: "Premium Fragrances",
    text: "Oudh, attar and Eau de Parfum from the Gulf's most revered houses — nothing ordinary.",
  },
  {
    icon: "heart",
    title: "Customer Satisfaction",
    text: "Warm, attentive guidance from a team that lives and breathes fragrance.",
  },
  {
    icon: "shieldCheck",
    title: "Authentic Brands",
    text: "Every bottle 100% genuine — no imitations, no inspired-by, ever.",
  },
  {
    icon: "bag",
    title: "Authorised Partners",
    text: "Sourced directly from the authorised distributors of every house we carry.",
  },
];

/** About / Our Story — composed from the design's vision, heritage and values. */
export function AboutView() {
  return (
    <main className={styles.page}>
      {/* Hero */}
      <section className={styles.hero}>
        <RemoteImage src={banners.ahmedAlMaghribi} alt="" fill className={styles.heroBg} />
        <div className={styles.heroScrim} />
        <Container className={styles.heroInner}>
          <nav className={styles.breadcrumb}>
            <Link href={ROUTES.home}>Home</Link>
            <span>/</span>
            <span className={styles.crumbAccent}>About Us</span>
          </nav>
          <span className={styles.heroEyebrowRow}>
            <span className={styles.heroRule} />
            <span className="eyebrow eyebrow-dark">Authentic Arabian Perfumery</span>
          </span>
          <h1 className={styles.heroTitle}>The Vision Behind Amal Perfumes</h1>
          <p className={styles.heroLede}>
            A Bengaluru maison devoted to authentic Oudh, attar and Eau de Parfum — drawn from the
            Gulf&apos;s most celebrated houses and delivered, genuine and sealed, across India.
          </p>
        </Container>
      </section>

      {/* Story */}
      <Container as="section" className={styles.story}>
        <Reveal>
          <div className={styles.storyImage}>
            <RemoteImage src={banners.vision} alt="Inside the Amal Perfumes store in Kammanahalli, Bengaluru" />
          </div>
        </Reveal>
        <Reveal delay={120}>
          <div className={styles.storyText}>
            <SectionHeader eyebrow="Our Story" title="A Trusted Name in Fragrance" align="left" />
            <p className={styles.storyLead}>{visionLead}</p>
            {visionBody ? <p className={styles.storyBody}>{visionBody}</p> : null}
            <p className={styles.storyVisit}>
              Visit us at {store.address}.
            </p>
          </div>
        </Reveal>
      </Container>

      {/* Stats */}
      <section className={styles.stats}>
        <Container className={styles.statsInner}>
          {STATS.map((stat, i) => (
            <Reveal key={stat.label} delay={i * 70}>
              <div className={styles.stat}>
                <span className={styles.statNum}>{stat.num}</span>
                <span className={styles.statLabel}>{stat.label}</span>
              </div>
            </Reveal>
          ))}
        </Container>
      </section>

      {/* Values */}
      <Container as="section" className={styles.values}>
        <Reveal>
          <SectionHeader eyebrow="What We Stand For" title="Our Commitment" />
        </Reveal>
        <div className={styles.valuesGrid}>
          {VALUES.map((value, i) => (
            <Reveal key={value.title} delay={i * 70}>
              <article className={styles.valueCard}>
                <Icon name={value.icon} size={22} className={styles.valueIcon} />
                <h3 className={styles.valueTitle}>{value.title}</h3>
                <p className={styles.valueText}>{value.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>

      {/* Heritage — The Art of Oud */}
      <section className={styles.heritage}>
        <Container className={styles.heritageInner}>
          <Reveal>
            <div className={styles.heritageText}>
              <span className="eyebrow eyebrow-dark">Heritage</span>
              <h2 className={styles.heritageTitle}>The Art of Oud</h2>
              <p className={styles.heritageLead}>
                For centuries, agarwood — oud — has been the soul of Arabian perfumery. Distilled from
                rare resinous heartwood, it carries smoke, depth and ceremony in a single drop.
              </p>
              <p className={styles.heritageBody}>
                From pure attar oils to modern Eau de Parfum, every oud in our collection comes sealed
                from authorised partners — the tradition, uncompromised.
              </p>
              <ButtonLink inverse variant="outline" href={ROUTES.discover("oud")}>
                Explore the Oud Collection
              </ButtonLink>
            </div>
          </Reveal>
          <Reveal delay={150}>
            <div className={styles.heritageImage}>
              <RemoteImage src={banners.ahmedAlMaghribi} alt="Oud craftsmanship" fill />
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Reused: Why Choose + closing CTA */}
      <WhyChoose />
      <ImmersiveCTA />
    </main>
  );
}
