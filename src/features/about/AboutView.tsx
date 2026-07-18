import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { RemoteImage } from "@/components/media/RemoteImage";
import { Reveal } from "@/components/motion/Reveal";
import { WhyChoose } from "@/features/home/sections/Showcase";
import { ImmersiveCTA } from "@/features/home/sections/Editorial";
import { SITE_CONTENT } from "@/data/site-content";
import { getLiveCatalog } from "@/lib/shopify/live-catalog";
import { ROUTES } from "@/constants/routes";

const { banners } = SITE_CONTENT;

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
export async function AboutView() {
  const { store, brands, products } = await getLiveCatalog();

  const sentences = store.vision.split(". ");
  const visionLead = (sentences[0] ?? store.vision).replace(/\.?$/, ".");
  const visionBody = sentences.slice(1).join(". ");

  const stats: ReadonlyArray<{ num: string; label: string }> = [
    { num: String(brands.length), label: "Authorised Houses" },
    { num: `${products.length}+`, label: "Fragrances Curated" },
    { num: "100%", label: "Genuine & Authentic" },
    { num: "Pan-India", label: "Delivery & COD" },
  ];

  return (
    <main className="bg-surface-page">
      {/* Hero */}
      <section className="relative overflow-hidden bg-noir-950 border-b border-line-on-dark">
        <RemoteImage src={banners.ahmedAlMaghribi} alt="" fill className="opacity-[0.22]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(20,16,10,0.96),rgba(20,16,10,0.7))]" />
        <Container className="relative flex flex-col items-start gap-4 pt-24 pb-16">
          <nav className="flex gap-2 font-sans text-2xs tracking-caps uppercase text-text-on-dark-muted">
            <Link href={ROUTES.home}>Home</Link>
            <span>/</span>
            <span className="text-gold-300">About Us</span>
          </nav>
          <span className="flex items-center gap-[14px]">
            <span className="h-px w-10 bg-gold-500" />
            <span className="eyebrow eyebrow-dark">Authentic Arabian Perfumery</span>
          </span>
          <h1 className="text-ivory-50 text-4xl leading-tight max-w-[16ch] max-mobile:text-3xl">
            The Vision Behind Amal Perfumes
          </h1>
          <p className="font-sans text-lg font-light text-ivory-200 max-w-[58ch]">
            A Bengaluru maison devoted to authentic Oudh, attar and Eau de Parfum — drawn from the
            Gulf&apos;s most celebrated houses and delivered, genuine and sealed, across India.
          </p>
        </Container>
      </section>

      {/* Story */}
      <Container
        as="section"
        className="py-24 grid grid-cols-[1fr_1.05fr] gap-16 items-center max-tablet:grid-cols-1 max-tablet:gap-8"
      >
        <Reveal>
          <div className="rounded-sm overflow-hidden border border-line shadow-card">
            <RemoteImage
              src={banners.vision}
              alt="Inside the Amal Perfumes store in Kammanahalli, Bengaluru"
              className="w-full block"
            />
          </div>
        </Reveal>
        <Reveal delay={120}>
          <div className="flex flex-col gap-5">
            <SectionHeader eyebrow="Our Story" title="A Trusted Name in Fragrance" align="left" />
            <p className="font-display italic text-xl text-text-body leading-[1.5] max-w-[52ch]">
              {visionLead}
            </p>
            {visionBody ? (
              <p className="font-sans text-base text-text-muted leading-loose max-w-[56ch]">{visionBody}</p>
            ) : null}
            <p className="font-sans text-sm text-text-faint">Visit us at {store.address}.</p>
          </div>
        </Reveal>
      </Container>

      {/* Stats */}
      <section className="bg-surface-inverse">
        <Container className="py-16 grid grid-cols-4 gap-8 max-mobile:grid-cols-2 max-mobile:gap-6">
          {stats.map((stat, i) => (
            <Reveal key={stat.label} delay={i * 70}>
              <div className="flex flex-col items-center gap-2 text-center">
                <span className="font-display text-4xl text-gold-300 leading-none max-mobile:text-3xl">
                  {stat.num}
                </span>
                <span className="font-sans text-2xs tracking-caps uppercase text-text-on-dark-muted">
                  {stat.label}
                </span>
              </div>
            </Reveal>
          ))}
        </Container>
      </section>

      {/* Values */}
      <Container as="section" className="py-24">
        <Reveal>
          <SectionHeader eyebrow="What We Stand For" title="Our Commitment" />
        </Reveal>
        <div className="grid grid-cols-4 gap-6 mt-8 max-tablet:grid-cols-2 max-mobile:grid-cols-1">
          {VALUES.map((value, i) => (
            <Reveal key={value.title} delay={i * 70}>
              <article className="p-8 bg-surface-card border border-line rounded-sm shadow-card flex flex-col gap-3 h-full">
                <Icon name={value.icon} size={22} className="text-gold-600" />
                <h3 className="text-xl">{value.title}</h3>
                <p className="font-sans text-sm text-text-muted leading-normal">{value.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>

      {/* Heritage — The Art of Oud */}
      <section className="bg-surface-inverse">
        <Container className="py-24 grid grid-cols-[1.05fr_1fr] gap-16 items-center max-tablet:grid-cols-1 max-tablet:gap-8">
          <Reveal>
            <div className="flex flex-col gap-[22px] items-start">
              <span className="eyebrow eyebrow-dark">Heritage</span>
              <h2 className="text-ivory-50 text-3xl leading-tight max-w-[14ch]">The Art of Oud</h2>
              <p className="font-display text-xl text-ivory-100 leading-[1.5] max-w-[44ch]">
                For centuries, agarwood — oud — has been the soul of Arabian perfumery. Distilled from
                rare resinous heartwood, it carries smoke, depth and ceremony in a single drop.
              </p>
              <p className="font-sans text-base text-text-on-dark-muted max-w-[52ch]">
                From pure attar oils to modern Eau de Parfum, every oud in our collection comes sealed
                from authorised partners — the tradition, uncompromised.
              </p>
              <ButtonLink inverse variant="outline" href={ROUTES.discover("oud")}>
                Explore the Oud Collection
              </ButtonLink>
            </div>
          </Reveal>
          <Reveal delay={150}>
            <div className="relative aspect-[4/5] rounded-sm overflow-hidden border border-line-on-dark max-tablet:aspect-[4/3]">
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
