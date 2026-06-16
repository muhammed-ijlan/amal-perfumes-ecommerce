/**
 * Domain types for the Amal Perfumes catalogue.
 *
 * These mirror the real Shopify store content captured in the design handoff
 * (`src/data/catalog.ts`). The `Catalog` type is the single source of truth the
 * data module is validated against (`... satisfies Catalog`).
 */

/** A Top / Heart / Base fragrance pyramid. Any tier may be absent. */
export interface FragranceNotes {
  top?: string[];
  heart?: string[];
  base?: string[];
}

/** A single product (perfume / attar / oud). */
export interface Product {
  handle: string;
  title: string;
  brand: string;
  price: number;
  /** Struck-through "was" price. `null` / absent ⇒ not on sale. */
  compareAt?: number | null;
  soldOut?: boolean;
  /** Sensory triplet, e.g. "Warm. Spicy. Indulgent." */
  tagline?: string;
  tags?: string[];
  /** Primary image URL. `null` ⇒ render the monogram placeholder. */
  img?: string | null;
  /** Alternate shot revealed on hover (cross-fade). */
  imgAlt?: string;
  /** Full PDP gallery; falls back to [img, imgAlt] when absent. */
  gallery?: string[];
  /** 1–2 sentence "what it smells like + the feeling". */
  profile?: string;
  /** PDP spec table (label → value), preserves insertion order. */
  specs?: Record<string, string>;
  notes?: FragranceNotes;
  /** Either a single sentence or a list of occasions. */
  whenToWear?: string | string[];
}

/** A fragrance house / partner brand. */
export interface Brand {
  name: string;
  handle: string;
  logo: string;
}

/**
 * A discovery facet — scent family, mood or occasion. Each carries a `match`
 * regular-expression source string run over `title + profile` to build a
 * filtered collection.
 */
export interface DiscoverItem {
  key: string;
  label: string;
  sub?: string;
  /** RegExp source (case-insensitive) matched against product copy. */
  match: string;
  img?: string;
  /** Educational blurb (used by note facets). */
  blurb?: string;
}

/** A key note with an educational blurb, used by the "Know Your Notes" band. */
export interface NoteFilter {
  key: string;
  label: string;
  match: string;
  blurb: string;
}

/** A curated layering recipe pairing two catalogue products. */
export interface LayeringCombo {
  name: string;
  how: string;
  result: string;
  handles: string[];
}

/** Editorial "story behind the house" with signature product handles. */
export interface BrandStory {
  handle: string;
  name: string;
  story: string;
  hero: string;
  signatures: string[];
}

export interface Video {
  title: string;
  youtubeId: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

/** Footer / quick-link policy entry. `internal` routes within the app. */
export interface PolicyLink {
  label: string;
  url: string;
  internal?: string;
}

export interface NewsletterCopy {
  title: string;
  sub: string;
}

export interface StoreInfo {
  name: string;
  legalName: string;
  logo: string;
  instagram: string;
  instagramUrl: string;
  whatsapp: string;
  whatsappUrl: string;
  email: string;
  address: string;
  designedBy: string;
  vision: string;
  valueProps: string[];
  whyChoose: string[];
  newsletter: NewsletterCopy;
  policies: PolicyLink[];
}

/** Homepage curation — product handles in display order, per the live site. */
export interface HomeSections {
  bestSellers: string[];
  trending: string[];
  exclusive: string[];
}

/** The complete catalogue object exported from `src/data/catalog.ts`. */
export interface Catalog {
  store: StoreInfo;
  banners: Record<string, string>;
  videos: Video[];
  sections: HomeSections;
  families: DiscoverItem[];
  moods: DiscoverItem[];
  occasions: DiscoverItem[];
  noteFilters: NoteFilter[];
  layering: LayeringCombo[];
  brandStories: BrandStory[];
  brands: Brand[];
  products: Product[];
  faq: FaqItem[];
}

/** A line item in the shopping cart. */
export interface CartLine {
  product: Product;
  qty: number;
}
