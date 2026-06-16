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
import { CATALOG } from "@/data/catalog";
import { ROUTES } from "@/constants/routes";
import { PDP_DELIVERY_STEPS, PDP_REASSURANCE } from "@/constants/ui";
import { getBrandByName, productsByBrand } from "@/lib/selectors";
import { useCart } from "@/features/cart/CartProvider";
import type { Product } from "@/types/catalog";
import styles from "./ProductView.module.css";

/** Product page (PDP) — gallery, buy box, specs, fragrance story, FAQ, more-from-brand. */
export function ProductView({ product }: { product: Product }) {
  const { add } = useCart();
  const images = useMemo(
    () =>
      product.gallery ??
      [product.img, product.imgAlt].filter((src): src is string => Boolean(src)),
    [product],
  );

  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setActiveImg(0);
    setQty(1);
  }, [product.handle]);

  const brandHandle = getBrandByName(product.brand)?.handle;
  const more = productsByBrand(product.brand)
    .filter((p) => p.handle !== product.handle)
    .slice(0, 4);
  const whenToWear = product.whenToWear;
  const mainImage = images[activeImg] ?? images[0];

  return (
    <main className={styles.page}>
      <Container as="section" className={styles.top}>
        {/* Gallery */}
        <div className={styles.gallery}>
          {images.length > 1 ? (
            <div className={`hscroll ${styles.thumbs}`}>
              {images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  className={[styles.thumb, i === activeImg ? styles.thumbActive : null]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => setActiveImg(i)}
                  aria-label={`View image ${i + 1}`}
                >
                  <RemoteImage src={src} alt="" fill />
                </button>
              ))}
            </div>
          ) : null}
          <div className={styles.mainImage}>
            {mainImage ? (
              <RemoteImage src={mainImage} alt={product.title} fill priority />
            ) : (
              <span className={styles.mainMonogram}>{product.title.slice(0, 1)}</span>
            )}
          </div>
        </div>

        {/* Buy box */}
        <div className={styles.buyBox}>
          <nav className={styles.breadcrumb}>
            <Link href={ROUTES.home}>Home</Link>
            <span>/</span>
            {brandHandle ? (
              <Link href={ROUTES.collection(brandHandle)} className={styles.crumbAccent}>
                {product.brand}
              </Link>
            ) : (
              <span className={styles.crumbAccent}>{product.brand}</span>
            )}
          </nav>

          <div>
            <h1 className={styles.title}>{product.title}</h1>
            {product.tagline ? <p className={styles.tagline}>{product.tagline}</p> : null}
          </div>

          <Price amount={product.price} compareAt={product.compareAt} size="lg" />

          {product.tags ? (
            <div className={styles.tags}>
              {product.tags.map((tag) => (
                <Badge key={tag}>{tag}</Badge>
              ))}
            </div>
          ) : null}

          <div className={styles.actions}>
            <QuantityStepper value={qty} onChange={setQty} />
            <Button
              size="lg"
              className={styles.addBtn}
              disabled={product.soldOut}
              icon={<Icon name="bag" size={16} />}
              onClick={() => add(product, qty)}
            >
              {product.soldOut ? "Sold Out" : "Add to Cart"}
            </Button>
          </div>
          <Button
            variant="outline"
            size="lg"
            fullWidth
            disabled={product.soldOut}
            onClick={() => add(product, qty)}
          >
            Buy It Now
          </Button>

          <div className={styles.deliveryRow}>
            {PDP_DELIVERY_STEPS.map(({ icon, label }, i) => (
              <Fragment key={label}>
                {i > 0 ? <span className={styles.deliveryDivider} /> : null}
                <span className={styles.deliveryStep}>
                  <Icon name={icon} size={18} className={styles.goldIcon} />
                  {label}
                </span>
              </Fragment>
            ))}
          </div>

          {product.specs ? (
            <dl className={styles.specs}>
              {Object.entries(product.specs).map(([key, value]) => (
                <div key={key} className={styles.specRow}>
                  <dt className={styles.specKey}>{key}</dt>
                  <dd className={styles.specVal}>{value}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          <div
            className={[styles.reassure, product.specs ? null : styles.reassureBordered]
              .filter(Boolean)
              .join(" ")}
          >
            {PDP_REASSURANCE.map(({ icon, label }) => (
              <span key={label} className={styles.reassureItem}>
                <Icon name={icon} size={16} className={styles.goldIcon} />
                {label}
              </span>
            ))}
          </div>
        </div>
      </Container>

      {/* Fragrance story (noir) */}
      {product.profile ? (
        <section className={styles.storyBand}>
          <Container className={styles.storyInner}>
            <div className={styles.storyHead}>
              <span className="eyebrow eyebrow-dark">Fragrance Profile</span>
              <p className={styles.profile}>{product.profile}</p>
            </div>
            {product.notes ? (
              <FragranceNotes notes={product.notes} inverse className={styles.notes} />
            ) : null}
            {whenToWear ? (
              <div className={styles.whenToWear}>
                <span className={styles.whenLabel}>When to Wear</span>
                {Array.isArray(whenToWear) ? (
                  <ul className={styles.whenList}>
                    {whenToWear.map((line) => (
                      <li key={line} className={styles.whenItem}>
                        <span className={styles.whenDot}>·</span>
                        {line}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={styles.whenText}>{whenToWear}</p>
                )}
              </div>
            ) : null}
          </Container>
        </section>
      ) : null}

      {/* More from brand + FAQ */}
      <Container as="section" className={styles.more}>
        {more.length > 0 ? (
          <>
            <SectionHeader
              eyebrow={product.brand}
              title={`More from ${product.brand}`}
              align="left"
              action={brandHandle ? { label: "View All", href: ROUTES.collection(brandHandle) } : undefined}
            />
            <div className={styles.moreGrid}>
              {more.map((p) => (
                <ProductCard key={p.handle} product={p} onAdd={(prod) => add(prod, 1)} />
              ))}
            </div>
          </>
        ) : null}
        <div className={styles.faqWrap}>
          <SectionHeader eyebrow="Questions" title="Frequently Asked" align="left" />
          <Accordion items={CATALOG.faq} defaultOpen={-1} className={styles.faq} />
        </div>
      </Container>
    </main>
  );
}
