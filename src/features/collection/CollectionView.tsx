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
    <main className="bg-surface-page">
      <section className="bg-surface-inverse border-b border-line-on-dark">
        <Container className="flex items-center justify-between gap-6 py-12">
          <div className="flex flex-col gap-2.5">
            <nav className="flex gap-2 font-sans text-2xs tracking-caps uppercase text-text-on-dark-muted">
              <Link href={ROUTES.home}>Home</Link>
              <span>/</span>
              <span className="text-gold-300">{crumb}</span>
            </nav>
            <h1 className="text-ivory-50 text-3xl">{title}</h1>
            <span className="font-sans text-sm text-text-on-dark-muted">
              {subPrefix ? `${subPrefix} · ` : ""}
              {count} fragrance{count === 1 ? "" : "s"}
              {catalogNote ? " in the captured catalog" : ""}
            </span>
          </div>
          {logo ? (
            <RemoteImage
              src={logo}
              alt=""
              className="max-h-16 max-w-[180px] object-contain invert hue-rotate-180 mix-blend-screen opacity-90 max-mobile:hidden"
            />
          ) : null}
        </Container>
      </section>

      <Container as="section" className="pt-6 pb-24">
        <div className="mb-8 flex flex-wrap items-center gap-4 border-b border-line pb-6 pt-[10px]">
          <button
            type="button"
            className={[
              "inline-flex items-center gap-2 rounded-pill border border-line-strong bg-transparent px-4 py-2 font-sans text-2xs tracking-caps uppercase text-text-muted cursor-pointer transition-[background-color_160ms_var(--ease-luxe),color_160ms_var(--ease-luxe),border-color_160ms_var(--ease-luxe)]",
              inStockOnly ? "bg-noir-900 text-gold-200 border-noir-900" : null,
            ]
              .filter(Boolean)
              .join(" ")}
            onClick={() => setInStockOnly((value) => !value)}
            aria-pressed={inStockOnly}
          >
            In Stock Only
          </button>
          <label className="ml-auto inline-flex items-center gap-2.5 font-sans text-xs tracking-wide uppercase text-text-muted">
            Sort
            <select
              className="rounded-sm border border-line-strong bg-surface-card px-3 py-2 font-sans text-sm text-text-body cursor-pointer"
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
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <Icon name="search" size={28} className="text-text-faint" />
            <p className="font-display text-xl text-text-muted">
              No products match here yet — see the full range on the live store.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-x-6 gap-y-12 max-tablet:grid-cols-3 max-mobile:grid-cols-2">
            {visible.map((product) => (
              <ProductCard key={product.handle} product={product} onAdd={add} />
            ))}
          </div>
        )}
      </Container>
    </main>
  );
}
