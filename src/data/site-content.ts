/**
 * Editorial site content — the parts of the storefront Shopify's Storefront
 * API has no equivalent for at all: store contact details, marketing
 * banners, scent-discovery facets, the layering guide, brand stories and
 * FAQ. This is genuine content, not mock/placeholder data standing in for
 * something Shopify could supply.
 *
 * Products and brands are never defined here — they come exclusively from
 * `src/lib/shopify/live-catalog.ts` (Storefront API). Layering/brand-story
 * product handles below are resolved against the live catalogue at render
 * time; a handle with no matching live product simply drops out.
 */
import type { Catalog } from "@/types/catalog";

export const SITE_CONTENT = {
  store: {
    name: "Amal Perfumes",
    legalName: "Amal Oudh & Perfumes",
    logo: "https://amalperfumes.com/cdn/shop/files/Untitled_design_1.png?height=100&v=1770721998",
    instagram: "@amalperfumesin",
    instagramUrl: "https://www.instagram.com/amalperfumesin",
    whatsapp: "+91 9591017902",
    whatsappUrl: "https://wa.me/919591017902?text=May+i+know+about+you..%3F",
    email: "amalperfumesglobal@gmail.com",
    address: "#17, Nehru Main Road, Venkateshappa Layout, Kammanahalli, Bengaluru 560084",
    designedBy: "I.Q.R.A. Digital Solutions",
    vision: "Amal Oudh & Perfumes is a leading provider of premium fragrances, specializing in authentic Oudh, Bakhoor, and luxurious perfumes. With a deep-rooted passion for traditional and contemporary scents, we offer a wide range of products that cater to our customers. Our commitment to quality and excellence ensures that each product embodies the essence of luxury, making us a trusted name in the fragrance industry.",
    valueProps: ["Premium Fragrances", "Customer Satisfaction", "Authentic Brands", "Authorised Partners"],
    whyChoose: ["Long Lasting", "Original Brands", "Pan India Delivery", "Scent for every occasion", "COD Available", "Skin-Friendly"],
    newsletter: { title: "Join our email list", sub: "Get exclusive deals and early access to new products." },
    policies: [
      { label: "Contact Us", url: "https://amalperfumes.com/pages/contact", internal: "contact" },
      { label: "Privacy Policy", url: "https://amalperfumes.com/policies/privacy-policy" },
      { label: "Terms & Conditions", url: "https://amalperfumes.com/pages/terms-conditions" },
      { label: "Refund & Return Policy", url: "https://amalperfumes.com/pages/return-policy" },
      { label: "Shipping Policy", url: "https://amalperfumes.com/pages/shipping-policy" },
      { label: "Disclaimer", url: "https://amalperfumes.com/pages/disclaimer" }
    ]
  },

  banners: {
    heroDesktop: "https://amalperfumes.com/cdn/shop/files/image_8fe296ff.png?v=1777443789&width=2000",
    heroMobile: "https://amalperfumes.com/cdn/shop/files/mob_banner_3.png?v=1777445905&width=1000",
    ahmedAlMaghribi: "https://amalperfumes.com/cdn/shop/files/ahmed_al_maghribi_1_1.webp?v=1777444701&width=2000",
    rasasiLattafa: "https://amalperfumes.com/cdn/shop/files/rasasilataafala.webp?v=1770898743&width=2000",
    oudLavender: "https://amalperfumes.com/cdn/shop/files/Artboard2_41dfa3e4-fdac-4cee-a3cf-3b6acfb3887a.jpg?v=1771569636&width=2000",
    asadBourbon: "https://amalperfumes.com/cdn/shop/files/Artboard1_1_43b53618-e461-402b-8a3d-929b19156d67.jpg?v=1771568424&width=2000",
    khamrah: "https://amalperfumes.com/cdn/shop/files/Artboard3_12308f73-3111-444d-828f-cd56e1d40d74.jpg?v=1771569046&width=2000",
    vision: "https://amalperfumes.com/cdn/shop/files/WhatsApp_Image_2026-02-27_at_2.16.36_PM_waifu2x_photo_noise1_scale.png?v=1772272195&width=3840"
  },

  videos: [
    { title: "Summer Oud by Ahmed Al Magribi", youtubeId: "FOtFo2BJKRE" },
    { title: "Khamrah by Lattafa", youtubeId: "HbaKHrqWtsw" }
  ],

  /* Scent families — derived from real product note profiles; match is a regex over title+profile */
  families: [
    { key: "oud", label: "Oud Collection", sub: "Resinous, smoky, regal", match: "oud|agarwood", img: "https://cdn.shopify.com/s/files/1/0982/9921/6186/files/Untitled_design_17.png?v=1771568762&width=900" },
    { key: "oriental", label: "Oriental Luxury", sub: "Saffron, amber, spice", match: "oriental|amber|saffron|spic|arabian", img: "https://cdn.shopify.com/s/files/1/0982/9921/6186/files/Untitled_design_20.png?v=1771569046&width=900" },
    { key: "floral", label: "Floral Elegance", sub: "Blooming, romantic, soft", match: "rose|floral|jasmine|peony|flower", img: "https://cdn.shopify.com/s/files/1/0982/9921/6186/files/VELVETROSE1.jpg?v=1774962909&width=900" },
    { key: "fresh", label: "Fresh & Clean", sub: "Aquatic, crisp, cool", match: "fresh|aquatic|ocean|marine|ice|cool|breeze|snow", img: "https://cdn.shopify.com/s/files/1/0982/9921/6186/files/Untitled_design_12.png?v=1771568031&width=900" },
    { key: "woody", label: "Woody & Smoky", sub: "Leather, cedar, depth", match: "wood|smok|leather|cedar|sandalwood|patchouli", img: "https://cdn.shopify.com/s/files/1/0982/9921/6186/files/BadeeAlOud_Oudforglory1.jpg?v=1775223976&width=900" },
    { key: "gourmand", label: "Sweet & Gourmand", sub: "Vanilla, caramel, indulgent", match: "vanilla|caramel|sweet|gourmand|praline|candy|honey|banana|pistachio|cacao", img: "https://cdn.shopify.com/s/files/1/0982/9921/6186/files/1_40a5c426-374c-419b-b38d-f911b4d400a6.png?v=1776765941&width=900" },
    { key: "citrus", label: "Citrus Collection", sub: "Bergamot, zest, light", match: "citrus|bergamot|lemon|orange|mandarin", img: "https://cdn.shopify.com/s/files/1/0982/9921/6186/files/ANAABIYEDH1.jpg?v=1774966520&width=900" },
    { key: "musk", label: "Musk & Powder", sub: "Clean, soft, intimate", match: "musk|powder", img: "https://cdn.shopify.com/s/files/1/0982/9921/6186/files/PUREMUSK1.jpg?v=1774961946&width=900" }
  ],

  /* Shop by mood — each maps to a regex over real profiles */
  moods: [
    { key: "mood-confident", label: "Confident", sub: "Spice & presence", match: "spic|pepper|bold|power|confiden", img: "https://cdn.shopify.com/s/files/1/0982/9921/6186/files/Capture_c437d401-d130-4555-a195-0f93cd739471.png?v=1775225027&width=900" },
    { key: "mood-romantic", label: "Romantic", sub: "Rose & warmth", match: "rose|romantic|floral|peony", img: "https://cdn.shopify.com/s/files/1/0982/9921/6186/files/Untitled_design_28.png?v=1771569843&width=900" },
    { key: "mood-fresh", label: "Fresh", sub: "Cool & energising", match: "fresh|aquatic|citrus|cool|energ", img: "https://cdn.shopify.com/s/files/1/0982/9921/6186/files/Untitled_design_13.png?v=1771568112&width=900" },
    { key: "mood-mysterious", label: "Mysterious", sub: "Dark oud & smoke", match: "oud|smok|dark|myster|incense", img: "https://cdn.shopify.com/s/files/1/0982/9921/6186/files/Untitled_design_31.png?v=1771570082&width=900" },
    { key: "mood-elegant", label: "Elegant", sub: "Soft musk & polish", match: "musk|powder|eleg|refin|grace", img: "https://cdn.shopify.com/s/files/1/0982/9921/6186/files/Capture_46185a13-4f4f-468e-bf1e-da296fb6e679.png?v=1776255812&width=900" },
    { key: "mood-bold", label: "Bold", sub: "Amber & intensity", match: "intense|amber|fire|strong|bold|power", img: "https://cdn.shopify.com/s/files/1/0982/9921/6186/files/Capture_13ba573f-ce21-411e-af34-c57b4984917f.png?v=1775231033&width=900" }
  ],

  /* Shop by occasion */
  occasions: [
    { key: "occ-office", label: "Office & Daily", sub: "Clean, subtle, refined", match: "fresh|clean|musk|light|subtle|daily", img: "https://cdn.shopify.com/s/files/1/0982/9921/6186/files/1_e2df2485-602d-4d55-9946-be6b63c4494a.png?v=1776247861&width=900" },
    { key: "occ-wedding", label: "Wedding", sub: "Rose, oud & ceremony", match: "rose|oud|royal|celebrat|wedding|special", img: "https://cdn.shopify.com/s/files/1/0982/9921/6186/files/Artboard4_b611e1d4-3fd6-4699-aba6-15a1e31fec63.jpg?v=1774869350&width=900" },
    { key: "occ-date", label: "Date Night", sub: "Sweet & magnetic", match: "sweet|vanilla|gourmand|romantic|addictive|seduc", img: "https://cdn.shopify.com/s/files/1/0982/9921/6186/files/2_4fa6c824-6b0e-4dfe-a5c2-bbc71b7c0e68.png?v=1776612669&width=900" },
    { key: "occ-events", label: "Special Events", sub: "Regal & memorable", match: "amber|saffron|royal|luxur|majestic|regal", img: "https://cdn.shopify.com/s/files/1/0982/9921/6186/files/Untitled_design_32.png?v=1771570361&width=900" },
    { key: "occ-winter", label: "Winter Signatures", sub: "Warm & enveloping", match: "oud|amber|spic|warm|winter|cinnamon", img: "https://cdn.shopify.com/s/files/1/0982/9921/6186/files/Untitled_design_19.png?v=1771568943&width=900" },
    { key: "occ-summer", label: "Summer Essentials", sub: "Light & luminous", match: "fresh|citrus|aquatic|tropical|summer|breeze", img: "https://cdn.shopify.com/s/files/1/0982/9921/6186/files/TROPICALVIBE1.png?v=1777032651&width=900" }
  ],

  /* World of fragrance — key ingredients with educational blurbs */
  noteFilters: [
    { key: "note-oud", label: "Oud", match: "oud", blurb: "Agarwood resin — the heart of Arabian perfumery. Deep, smoky, and resinous; the most precious raw material in fragrance." },
    { key: "note-rose", label: "Rose", match: "rose", blurb: "The queen of flowers. In Arabic blends, rose is dark and velvety — romance with gravity." },
    { key: "note-saffron", label: "Saffron", match: "saffron", blurb: "The world's most precious spice — leathery, golden warmth that opens regal compositions." },
    { key: "note-amber", label: "Amber", match: "amber", blurb: "A glowing, resinous sweetness that wraps a fragrance in warmth and makes it linger." },
    { key: "note-vanilla", label: "Vanilla", match: "vanilla", blurb: "Creamy and comforting — the base of every great gourmand, from caramel to tonka." },
    { key: "note-musk", label: "Musk", match: "musk", blurb: "The skin-scent — clean, soft, intimate. The quiet finish that makes a perfume feel personal." },
    { key: "note-sandalwood", label: "Sandalwood", match: "sandalwood", blurb: "Creamy, meditative wood — smooths spice and florals into a seamless dry-down." },
    { key: "note-bergamot", label: "Bergamot", match: "bergamot", blurb: "Sparkling Italian citrus — the bright lift that opens a composition before the heart blooms." }
  ],

  /* Layering combinations — pairs resolved against live products by handle */
  layering: [
    { name: "The Velvet Evening", how: "Spray Oud Najdia first, let it settle, then crown it with Khamrah.", result: "Smoky oud beneath spiced dates and vanilla — deeper, sweeter, longer.", handles: ["oud-najdia", "lattafa-khamrah"] },
    { name: "The Modern Classic", how: "Musk Abiyad on skin, Hawas for Him over it.", result: "A clean musk base gives the aquatic freshness of Hawas a soft, polished landing.", handles: ["musk-abiyad", "rasasi-hawas-for-him"] },
    { name: "The Royal Occasion", how: "Velvet Rose at the pulse points, Ameer Al Oudh Intense above.", result: "Dark rose wrapped in regal oud and saffron — made for ceremonies.", handles: ["velvet-rose", "lattafa-ameer-al-oudh"] }
  ],

  /* Featured house stories — signature handles resolved against live products */
  brandStories: [
    { handle: "ahmed-al-maghribi", name: "Ahmed Al Maghribi", story: "A house devoted to classic Arabic perfumery — oud, attar oils and extraits crafted in the Gulf tradition, each bottle carrying a certificate of authenticity.", hero: "https://cdn.shopify.com/s/files/1/0982/9921/6186/files/Artboard4_b611e1d4-3fd6-4699-aba6-15a1e31fec63.jpg?v=1774869350&width=1200", signatures: ["marj", "ahmed-al-maghribi-oud-roses", "ahmed-al-maghribi-bin-shaikh"] },
    { handle: "lattafa-collection", name: "Lattafa", story: "The UAE house that made Arabian luxury accessible — gourmand ouds and modern orientals that became global bestsellers.", hero: "https://cdn.shopify.com/s/files/1/0982/9921/6186/files/Untitled_design_20.png?v=1771569046&width=1200", signatures: ["lattafa-khamrah", "lattafa-asad-bourbon", "yara"] },
    { handle: "rasasi-perfumes", name: "Rasasi", story: "Dubai's perfume institution — home of the Hawas line, where aquatic freshness meets oriental depth.", hero: "https://cdn.shopify.com/s/files/1/0982/9921/6186/files/Untitled_design_13.png?v=1771568112&width=1200", signatures: ["rasasi-hawas-for-him", "hawas-ice", "hawas-fire"] },
    { handle: "afnan-perfumes", name: "Afnan", story: "Bold, contemporary compositions from the Emirates — the 9PM line is a modern icon of the night.", hero: "https://cdn.shopify.com/s/files/1/0982/9921/6186/files/Untitled_design_5_b3251bb8-8a1e-46d6-b268-214773f94385.png?v=1772274340&width=1200", signatures: ["9-pm", "9pm-elixir", "rare-reef"] }
  ],

  faq: [
    { q: "What is the difference between perfume and attar?", a: "Perfumes are alcohol-based fragrances that offer a bold, diffusive scent trail. Attars, on the other hand, are oil-based, alcohol-free, and provide a richer, longer-lasting aroma closer to the skin." },
    { q: "Are the attars 100% original and authentic?", a: "Yes. All attars sold on our store are 100% genuine and authentic, sourced directly from authorized distributors and trusted suppliers of brands such as Ahmed Al Maghribi, Lattafa, Afnan, Rasasi, and others. We do not sell imitations or inspired versions." },
    { q: "Do the attars come sealed and unused?", a: "Yes. Every attar is new, unused, and sealed (where applicable) as received from the brand or distributor. We do not sell testers or refilled products." },
    { q: "Will the fragrance last long?", a: "Attar longevity depends on the brand, ingredients, concentration, skin type, and usage. Since attars are oil-based, they generally last longer than alcohol-based perfumes when applied properly." },
    { q: "How should I apply attar for best performance?", a: "Apply a small amount on pulse points such as the wrists, behind the ears, or neck. Avoid rubbing, as it can alter the fragrance profile." }
  ]
} satisfies Omit<Catalog, "products" | "brands">;
