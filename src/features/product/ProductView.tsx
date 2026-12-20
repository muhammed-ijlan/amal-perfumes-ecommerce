"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Price } from "@/components/ui/Price";
import { Icon } from "@/components/ui/Icon";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { ProductCard } from "@/components/commerce/ProductCard";
import { FragranceNotes } from "@/components/commerce/FragranceNotes";
import { Accordion } from "@/components/commerce/Accordion";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { Container } from "@/components/layout/Container";
import { RemoteImage } from "@/components/media/RemoteImage";
import { useCatalog } from "@/data/catalog-context";
import { ROUTES } from "@/constants/routes";
import { PDP_DELIVERY_STEPS, PDP_REASSURANCE } from "@/constants/ui";
import { getBrandByName, productsByBrand } from "@/lib/selectors";
import { useCart } from "@/features/cart/CartProvider";
import type { Product } from "@/types/catalog";

/** Product page (PDP) — gallery, buy box, specs, fragrance story, FAQ, more-from-brand. */
export function ProductView({ product: base }: { product: Product }) {
  const [id, select] = useState(base.variantId);
  const variant = base.variants?.find(v => v.id === id);
  const product = variant ? { ...base, variantId: variant.id, price: variant.price,
    compareAt: variant.compareAt, soldOut: !variant.available, img: variant.image ?? base.img } : base;
  const { add } = useCart();
  const catalog = useCatalog();
  const images = useMemo(
    () =>
      product.gallery ??
      [product.img, product.imgAlt].filter((src): src is string => Boolean(src)),
    [product.gallery, product.img, product.imgAlt],
  );

  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setActiveImg(0);
    setQty(1);
  }, [product.handle]);

  const brandHandle = getBrandByName(catalog, product.brand)?.handle;
  const more = productsByBrand(catalog, product.brand)
    .filter((p) => p.handle !== product.handle)
    .slice(0, 4);
  const whenToWear = product.whenToWear;
  const mainImage = images[activeImg] ?? images[0];

  return (
    <main className="bg-surface-page">
      <Container
        as="section"
        className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-16 pt-8 pb-24 max-tablet:grid-cols-1 max-tablet:gap-8"
      >
        {/* Gallery */}
        <div className="flex items-start gap-[14px] max-mobile:flex-col-reverse max-mobile:items-stretch">
          {images.length > 1 ? (
            <div className="hscroll flex shrink-0 flex-col gap-2 max-h-[640px] overflow-y-auto max-mobile:max-h-none max-mobile:w-full max-mobile:flex-row max-mobile:overflow-x-auto max-mobile:overflow-y-visible">
              {images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  className={[
                    "relative h-[78px] w-16 shrink-0 cursor-pointer overflow-hidden rounded-xs border bg-surface-sunken p-0 transition-[border-color_160ms_var(--ease-luxe),opacity_160ms_var(--ease-luxe)]",
                    i === activeImg ? "border-gold-500 opacity-100" : "border-line opacity-75",
                  ].join(" ")}
                  onClick={() => setActiveImg(i)}
                  aria-label={`View image ${i + 1}`}
                >
                  <RemoteImage src={src} alt="" fill />
                </button>
              ))}
            </div>
          ) : null}
          <div className="relative flex-1 aspect-[4/5] overflow-hidden rounded-sm border border-line bg-surface-sunken max-mobile:w-full">
            {mainImage ? (
              <RemoteImage src={mainImage} alt={product.title} fill priority />
            ) : (
              <span className="absolute inset-0 grid place-items-center font-display text-3xl italic text-ivory-300">
                {product.title.slice(0, 1)}
              </span>
            )}
          </div>
        </div>

        {/* Buy box */}
        <div className="flex flex-col gap-[18px] pt-2">
          <nav className="flex gap-2 font-sans text-2xs uppercase tracking-caps text-text-faint">
            <Link href={ROUTES.home}>Home</Link>
            <span>/</span>
            {brandHandle ? (
              <Link href={ROUTES.collection(brandHandle)} className="text-text-accent">
                {product.brand}
              </Link>
            ) : (
              <span className="text-text-accent">{product.brand}</span>
            )}
          </nav>

          <div>
            <h1 className="text-3xl max-mobile:text-2xl">{product.title}</h1>
            {product.tagline ? (
              <p className="mt-1.5 font-display text-xl italic text-text-muted">{product.tagline}</p>
            ) : null}
          </div>

          {base.variants && base.variants.length > 1 && (
            <label className="flex flex-col gap-2">Choose an option
              <select className="border border-line bg-surface-page p-3" value={product.variantId}
                onChange={e => {
                  select(e.target.value);
                  setQty(1);
                  const image = base.variants?.find(v => v.id === e.target.value)?.image;
                  setActiveImg(image ? Math.max(0, images.indexOf(image)) : 0);
                }}>
                {base.variants.map(v => <option key={v.id} value={v.id}>{v.title}{v.available ? "" : " — Sold out"}</option>)}
              </select>
            </label>
          )}
          <Price amount={product.price} compareAt={product.compareAt} size="lg" />

          {product.tags ? (
            <div className="flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <Badge key={tag}>{tag}</Badge>
              ))}
            </div>
          ) : null}

          <div className="mt-1.5 flex flex-wrap items-center gap-3">
            <QuantityStepper value={qty} onChange={setQty} />
            <Button
              size="lg"
              className="min-w-[200px] flex-1"
              disabled={product.soldOut}
              icon={<Icon name="bag" size={16} />}
              onClick={() => add(product, qty)}
            >
              {product.soldOut ? "Sold Out" : "Add to Cart"}
            </Button>
          </div>
          <p className="text-sm text-text-muted">{catalog.store.codNotice}</p>
          <Button
            variant="outline"
            size="lg"
            fullWidth
            disabled={product.soldOut}
            onClick={() => add(product, qty)}
          >
            Review in Cart
          </Button>

          <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-1.5 rounded-sm border border-line bg-surface-sunken px-[14px] py-4">
            {PDP_DELIVERY_STEPS.map(({ icon, label }, i) => (
              <Fragment key={label}>
                {i > 0 ? <span className="h-px min-w-6 bg-gold-400" /> : null}
                <span className="flex flex-col items-center gap-1.5 text-center font-sans text-2xs uppercase tracking-wide text-text-muted">
                  <Icon name={icon} size={18} className="text-gold-600" />
                  {label}
                </span>
              </Fragment>
            ))}
          </div>

          {product.specs ? (
            <dl className="m-0 border-t border-line">
              {Object.entries(product.specs).map(([key, value]) => (
                <div
                  key={key}
                  className="grid grid-cols-[160px_1fr] gap-4 border-b border-line px-0.5 py-2.5 max-mobile:grid-cols-[130px_1fr]"
                >
                  <dt className="self-center font-sans text-2xs font-medium uppercase tracking-caps text-text-faint">
                    {key}
                  </dt>
                  <dd className="m-0 font-sans text-sm text-text-body">{value}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          <div
            className={[
              "flex flex-wrap gap-[22px] pt-2.5",
              product.specs ? null : "border-t border-line",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {PDP_REASSURANCE.map(({ icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-2 font-sans text-2xs uppercase tracking-wide text-text-muted"
              >
                <Icon name={icon} size={16} className="text-gold-600" />
                {label}
              </span>
            ))}
          </div>
        </div>
      </Container>

      {/* Fragrance story (noir) */}
      {product.profile ? (
        <section className="bg-surface-inverse">
          <Container className="flex flex-col gap-12 py-16">
            <div className="max-w-[760px]">
              <span className="eyebrow eyebrow-dark">Fragrance Profile</span>
              <p className="mt-3 font-display text-2xl leading-[1.4] text-ivory-100">{product.profile}</p>
            </div>
            {product.notes ? (
              <FragranceNotes notes={product.notes} inverse className="-ml-6 max-mobile:ml-0" />
            ) : null}
            {whenToWear ? (
              <div className="max-w-[60ch] font-sans text-base text-text-on-dark-muted">
                <span className="mb-2.5 block text-2xs font-medium uppercase tracking-caps text-gold-300">
                  When to Wear
                </span>
                {Array.isArray(whenToWear) ? (
                  <ul className="m-0 flex list-none flex-col gap-2 p-0">
                    {whenToWear.map((line) => (
                      <li key={line} className="flex items-baseline gap-3">
                        <span className="shrink-0 text-gold-500">·</span>
                        {line}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>{whenToWear}</p>
                )}
              </div>
            ) : null}
          </Container>
        </section>
      ) : null}

      {/* More from brand + FAQ */}
      <Container as="section" className="py-24">
        {more.length > 0 ? (
          <>
            <SectionHeader
              eyebrow={product.brand}
              title={`More from ${product.brand}`}
              align="left"
              action={brandHandle ? { label: "View All", href: ROUTES.collection(brandHandle) } : undefined}
            />
            <div className="mx-0 mt-8 mb-24 grid grid-cols-4 gap-6 max-tablet:grid-cols-3 max-mobile:grid-cols-2">
              {more.map((p) => (
                <ProductCard key={p.handle} product={p} onAdd={(prod) => add(prod, 1)} />
              ))}
            </div>
          </>
        ) : null}
        <div className="max-w-[760px]">
          <SectionHeader eyebrow="Questions" title="Frequently Asked" align="left" />
          <Accordion items={catalog.faq} defaultOpen={-1} className="mt-6" />
        </div>
      </Container>
    </main>
  );
}
