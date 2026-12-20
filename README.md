# Amal Perfumes storefront

Next.js App Router with Shopify Storefront API commerce, hosted checkout and optional Customer Account API sign-in. The public preview uses real products and carts. Checkout and form submissions go to the live business.

## Local preview

Use Node 24. Copy the example only on first setup.

```sh
npm ci
test -f .env.local || cp .env.example .env.local
npm run dev -- --hostname 127.0.0.1 --port 3100
```

Open http://127.0.0.1:3100. In another terminal run `node scripts/check-storefront.mjs`. The checks assume Kaaf and New Arrivals remain published. Run `npm run typecheck`, `npm run lint` and `npm run build` before deployment. Stop dev before building in the same directory.

## Shopify setup

- Keep .env.local private. For full access disable SHOPIFY_PUBLIC_PREVIEW, supply a private Headless Storefront API token, set the customer account client ID and set APP_URL to the registered origin without a trailing slash. Register /api/auth/callback and the logout URL with Shopify. Preview uses the hosted Shopify account when the client ID is absent. It skips protected product metafields and metaobjects.
- Publish products and collections to Headless. Use new-arrivals for the dedicated navigation link. Optional collections best-sellers, trending-fragrances and exclusive-scents override the three homepage rows in Shopify order. Without them the rows use sales, creation date and price. Other collections are treated as perfume houses.
- For optional homepage editing, create a storefront-readable metaobject definition storefront_settings and publish one entry with handle main. Use file fields restricted to images for hero_desktop, hero_mobile, promo_image and vision_image. Optional text fields are hero_heading, hero_description, announcement, cod_notice, vision, address and email. Missing values use src/data/site-content.ts. Changes can take five minutes plus a refresh. The notice controls copy only.
- Keep SHOPIFY_ONLINE_STORE_URL pointing to a working Shopify Online Store origin. Before moving amalperfumes.com to Next.js, configure a separate Shopify origin for contact and newsletter POSTs, custom policy pages and theme assets. Test Shopify spam protection, email delivery, consent and redirects on staging. Existing /cdn/shop assets also need a Shopify host or CDN mapping at cutover.
- The cart uses the Shopify checkout URL. Verify Cashfree OCC, partial COD fee handling, shipping, Discount Mix gifts, fulfilment, reviews, marketing pixels and customer sync before launch. No payment logic is simulated. Verify account DNS and replace temporary callback URLs.
- Current query limits are 20 variants per product, 5 collections per product, 50 collections, 250 products per featured collection and 1,000 catalog products. Discovery, stories, videos, FAQs and some campaign copy still use local content.

## Architecture

A feature-first layout with a strict separation between **data**, **domain types**,
**constants**, reusable **design-system components**, and **feature views**.

```
src/
├── app/                     # routes (App Router)
│   ├── layout.tsx           # fonts, metadata, providers, header/footer shell, cart drawer
│   ├── page.tsx             # home
│   ├── products/[handle]/   # PDP        (SSG + generateMetadata)
│   ├── collections/[handle]/# brand PLP   (SSG)
│   ├── discover/[key]/      # scent-facet PLP (family / mood / occasion / note)
│   ├── brands/ · contact/   # static pages
│   └── not-found.tsx
├── components/              # design system (presentational, reusable)
│   ├── ui/                  # Button, ButtonLink, Badge, Price, Input, QuantityStepper, Icon
│   ├── commerce/            # ProductCard, FragranceNotes, Accordion
│   ├── layout/              # Container, SectionHeader, BrandTile, Header, Footer
│   ├── media/               # RemoteImage
│   └── motion/              # Reveal (scroll-reveal)
├── features/                # screen-level views + their sections
│   ├── home/                # HomeView + sections (hero, discovery, editorial, scroll-story…)
│   ├── product/ · collection/ · brands/ · contact/
│   └── cart/                # CartProvider (context + localStorage) + CartDrawer
├── data/site-content.ts     # editorial defaults
├── lib/
│   ├── selectors.ts         # catalogue selectors
│   ├── sorting.ts · format.ts
│   └── hooks/               # useViewport, useScrollProgress, useReducedMotion
├── types/catalog.ts         # all domain types
├── constants/               # routes, navigation, ui config
├── config/site.ts           # domain + data-source flag
└── styles/tokens/           # colors, typography, spacing, base (the design tokens)
```

### Design tokens

The whole visual language lives in `src/styles/tokens/` as CSS custom properties —
the warm noir/ivory/gold palette, the Cormorant + Jost type scale, 4px spacing,
near-sharp radii, warm-tinted shadows and the `--ease-luxe` motion curve. Components
reference these tokens through Tailwind utilities, so a rebrand is a token edit.
