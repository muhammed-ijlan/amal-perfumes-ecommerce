# Amal Perfumes — Storefront (v2.0)

A custom **Next.js + TypeScript** re-skin of the [Amal Perfumes](https://amalperfumes.com)
Shopify storefront — the luxury **"oud noir"** redesign. Same business, same catalogue,
dramatically elevated presentation.

> **Status:** front-end complete, running on **mock data**. The catalogue currently
> reads from a local module that mirrors the live Shopify store; a Shopify Storefront
> API connector will replace that source without touching the UI (see
> [Shopify integration](#shopify-integration)). Intended to deploy on the existing
> `amalperfumes.com` domain.

## Tech stack

- **Next.js 15** (App Router) + **React 19**
- **TypeScript** (strict, `noUncheckedIndexedAccess`)
- **CSS Modules** + a CSS-custom-property design-token system (no UI framework)
- **next/font** (Cormorant Garamond + Jost, self-hosted via the optimizer)
- Static generation (SSG) for every product, collection and discovery route, with
  per-page metadata

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (prerenders all routes)
npm run start    # serve the production build
npm run lint     # eslint
npm run typecheck# tsc --noEmit
```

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
├── data/catalog.ts          # MOCK catalogue (mirrors the Shopify store)
├── lib/
│   ├── selectors.ts         # the only module that reads the catalogue (the data seam)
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
reference these tokens through CSS Modules, so a rebrand is a token edit.

## Shopify integration

This storefront is designed to swap its data source with **one change**:

- Every component/route reads catalogue data exclusively through
  **`src/lib/selectors.ts`** (`getProduct`, `productsByBrand`, `productsByMatch`,
  `searchProducts`, …). Nothing imports `src/data/catalog.ts` for product queries
  directly.
- `src/config/site.ts` carries a `dataSource: "mock" | "shopify"` flag and the
  canonical domain.
- To go live, implement a Shopify **Storefront API** client and have the selectors
  resolve from it (the read functions become the connector's surface; routes already
  use `generateStaticParams`/`generateMetadata` and can move to ISR/`revalidate`).

Cart state (`features/cart`) is local/session today; checkout is stubbed to hand off
to Shopify checkout, matching the live store's flow.

## Notes & caveats

- **Imagery** is hot-linked from the Shopify CDN (`cdn.shopify.com`,
  `amalperfumes.com`) and already carries `?width=` sizing params, so it is served
  via a thin `RemoteImage` wrapper (plain `<img>` + native lazy-loading). The allowed
  hosts are listed in `next.config.ts` for an easy switch to `next/image` once assets
  are brought in-house.
- **Fonts** are a substitution (Cormorant Garamond + Jost) for the original theme
  webfonts, matching the redesign direction.
- Product copy follows the brand voice: sensory triplets ("Warm. Spicy. Indulgent."),
  trust vocabulary, and ₹ prices with Indian digit grouping and no decimals.
