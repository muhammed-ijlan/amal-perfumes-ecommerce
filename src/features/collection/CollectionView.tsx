"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ProductCard } from "@/components/commerce/ProductCard";
import { Icon } from "@/components/ui/Icon";
import { Container } from "@/components/layout/Container";
import { RemoteImage } from "@/components/media/RemoteImage";
import { ROUTES } from "@/constants/routes";
import type { SortKey } from "@/constants/ui";
import { SORT_OPTIONS, sortProducts } from "@/lib/sorting";
import { useCart } from "@/features/cart/CartProvider";
import type { Product } from "@/types/catalog";
import styles from "./CollectionView.module.css";

export interface CollectionViewProps {
  title: string;
  /** Breadcrumb label — "Brands" or "Discover". */
  crumb: string;
  /** Facet subtitle prefixed before the product count. */
  subPrefix?: string;
  /** Optional brand logo for the hero. */
  logo?: string;
  products: Product[];
  /** Append "in the captured catalog" to the count (brand pages). */
  catalogNote?: boolean;
}

/** Collection (PLP) — brand or scent-facet scope, sort + availability filter, grid. */
export function CollectionView({
  title,
  crumb,
  subPrefix,
  logo,
  products,
  catalogNote = false,
}: CollectionViewProps) {
  const { add } = useCart();
  const [sort, setSort] = useState<SortKey>("featured");
  const [inStockOnly, setInStockOnly] = useState(false);

  const visible = useMemo(() => {
    const filtered = inStockOnly ? products.filter((p) => !p.soldOut) : products;
    return sortProducts(filtered, sort);
  }, [products, inStockOnly, sort]);

  const count = visible.length;

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <Container className={styles.heroInner}>
          <div className={styles.heroText}>
            <nav className={styles.breadcrumb}>
              <Link href={ROUTES.home}>Home</Link>
              <span>/</span>
              <span className={styles.crumbAccent}>{crumb}</span>
            </nav>
            <h1 className={styles.title}>{title}</h1>
            <span className={styles.sub}>
              {subPrefix ? `${subPrefix} · ` : ""}
              {count} fragrance{count === 1 ? "" : "s"}
              {catalogNote ? " in the captured catalog" : ""}
            </span>
          </div>
          {logo ? <RemoteImage src={logo} alt="" className={styles.logo} /> : null}
        </Container>
      </section>

      <Container as="section" className={styles.body}>
        <div className={styles.toolbar}>
          <button
            type="button"
            className={[styles.filterBtn, inStockOnly ? styles.filterActive : null]
              .filter(Boolean)
              .join(" ")}
            onClick={() => setInStockOnly((value) => !value)}
            aria-pressed={inStockOnly}
          >
            In Stock Only
          </button>
          <label className={styles.sortLabel}>
            Sort
            <select
              className={styles.sortSelect}
              value={sort}
              onChange={(event) => setSort(event.target.value as SortKey)}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.key} value={option.key}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {count === 0 ? (
          <div className={styles.empty}>
            <Icon name="search" size={28} className={styles.emptyIcon} />
            <p className={styles.emptyText}>
              No products match here yet — see the full range on the live store.
            </p>
          </div>
        ) : (
          <div className={styles.grid}>
            {visible.map((product) => (
              <ProductCard key={product.handle} product={product} onAdd={add} />
            ))}
          </div>
        )}
      </Container>
    </main>
  );
}
