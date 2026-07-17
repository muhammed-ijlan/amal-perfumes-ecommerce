"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { ProductCard } from "@/components/commerce/ProductCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useCatalog } from "@/data/catalog-context";
import { ROUTES } from "@/constants/routes";
import type { SortKey } from "@/constants/ui";
import { SORT_OPTIONS, sortProducts } from "@/lib/sorting";
import { isOnSale } from "@/lib/format";
import { useCart } from "@/features/cart/CartProvider";

interface PriceBucket {
  key: string;
  label: string;
  test: (price: number) => boolean;
}

const PRICE_BUCKETS: PriceBucket[] = [
  { key: "u2000", label: "Under ₹2,000", test: (p) => p < 2000 },
  { key: "2000-4000", label: "₹2,000 – ₹4,000", test: (p) => p >= 2000 && p < 4000 },
  { key: "4000-8000", label: "₹4,000 – ₹8,000", test: (p) => p >= 4000 && p < 8000 },
  { key: "8000plus", label: "₹8,000 & Above", test: (p) => p >= 8000 },
];

const CHECKBOX = "h-[15px] w-[15px] shrink-0 cursor-pointer accent-noir-900";
const FILTER_LABEL = "font-sans text-2xs font-medium tracking-caps uppercase text-text-muted";

/** All-products catalogue page — search, brand/price/availability filters, dense grid. No hero/editorial content. */
export function ShopView() {
  const { add } = useCart();
  const { products } = useCatalog();
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedBrands, setSelectedBrands] = useState<Set<string>>(new Set());
  const [priceBucket, setPriceBucket] = useState<string | null>(null);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Debounce the search text so fast typing doesn't re-filter/re-render the
  // full grid on every keystroke — only once the user pauses.
  useEffect(() => {
    const id = setTimeout(() => setDebouncedQuery(query), 150);
    return () => clearTimeout(id);
  }, [query]);

  const total = products.length;
  const brandCounts = useMemo<ReadonlyArray<[string, number]>>(
    () =>
      Array.from(
        products.reduce(
          (map, p) => map.set(p.brand, (map.get(p.brand) ?? 0) + 1),
          new Map<string, number>(),
        ),
      ).sort(([a], [b]) => a.localeCompare(b)),
    [products],
  );

  const activeBucket = PRICE_BUCKETS.find((b) => b.key === priceBucket) ?? null;

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) => {
      const next = new Set(prev);
      if (next.has(brand)) next.delete(brand);
      else next.add(brand);
      return next;
    });
  };

  const visible = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    let list = products;
    if (q) list = list.filter((p) => `${p.title} ${p.brand}`.toLowerCase().includes(q));
    if (selectedBrands.size) list = list.filter((p) => selectedBrands.has(p.brand));
    if (activeBucket) list = list.filter((p) => activeBucket.test(p.price));
    if (inStockOnly) list = list.filter((p) => !p.soldOut);
    if (onSaleOnly) list = list.filter((p) => isOnSale(p.price, p.compareAt));
    return sortProducts(list, sort);
  }, [products, debouncedQuery, selectedBrands, activeBucket, inStockOnly, onSaleOnly, sort]);

  const activeFilterCount =
    selectedBrands.size + (priceBucket ? 1 : 0) + (inStockOnly ? 1 : 0) + (onSaleOnly ? 1 : 0);
  const hasActiveFilters = activeFilterCount > 0 || debouncedQuery.trim().length > 0;

  const clearAll = () => {
    setQuery("");
    setDebouncedQuery("");
    setSelectedBrands(new Set());
    setPriceBucket(null);
    setInStockOnly(false);
    setOnSaleOnly(false);
  };

  return (
    <main className="bg-surface-page">
      <Container as="section" className="border-b border-line pb-6 pt-10">
        <nav className="flex gap-2 font-sans text-2xs tracking-caps uppercase text-text-faint">
          <Link href={ROUTES.home} className="transition-colors hover:text-text-accent">
            Home
          </Link>
          <span>/</span>
          <span className="text-text-accent">Shop All</span>
        </nav>
        <h1 className="mt-2 text-3xl">All Fragrances</h1>
        <p className="mt-2 font-sans text-sm text-text-muted">
          {total} fragrance{total === 1 ? "" : "s"} across {brandCounts.length} authorised houses
        </p>
      </Container>

      <Container as="section" className="py-8 max-mobile:py-6">
        <div className="grid grid-cols-[240px_1fr] items-start gap-10 max-tablet:grid-cols-1 max-tablet:gap-5">
          {/* Filters */}
          <aside
            className={[
              "flex flex-col gap-7 tablet:sticky tablet:top-28",
              filtersOpen ? "" : "max-tablet:hidden",
            ].join(" ")}
          >
            <label className="flex items-center gap-2 rounded-sm border border-line-strong bg-surface-card px-3 py-2.5 transition-colors duration-[160ms] ease-luxe focus-within:border-gold-500">
              <Icon name="search" size={16} className="shrink-0 text-text-faint" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search fragrances, brands…"
                className="w-full border-0 bg-transparent font-sans text-sm text-text-body outline-none placeholder:text-text-faint"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setDebouncedQuery("");
                  }}
                  aria-label="Clear search"
                  className="shrink-0 cursor-pointer border-0 bg-transparent text-text-faint transition-colors hover:text-text-body"
                >
                  <Icon name="x" size={14} />
                </button>
              ) : null}
            </label>

            <div className="flex flex-col gap-3 border-t border-line pt-6">
              <span className={FILTER_LABEL}>Brand</span>
              <div className="hscroll flex max-h-[320px] flex-col gap-3 overflow-y-auto pr-1">
                {brandCounts.map(([brand, count]) => (
                  <label key={brand} className="group flex cursor-pointer items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={selectedBrands.has(brand)}
                      onChange={() => toggleBrand(brand)}
                      className={CHECKBOX}
                    />
                    <span className="flex-1 font-sans text-sm text-text-body transition-colors group-hover:text-accent-strong">
                      {brand}
                    </span>
                    <span className="font-sans text-2xs text-text-faint">{count}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1 border-t border-line pt-6">
              <span className={`${FILTER_LABEL} mb-2`}>Price</span>
              {PRICE_BUCKETS.map((bucket) => {
                const active = priceBucket === bucket.key;
                return (
                  <button
                    key={bucket.key}
                    type="button"
                    onClick={() => setPriceBucket(active ? null : bucket.key)}
                    className={[
                      "flex cursor-pointer items-center gap-2.5 rounded-sm border-0 bg-transparent px-0 py-2 text-left font-sans text-sm transition-colors duration-[160ms] ease-luxe",
                      active ? "text-text-accent" : "text-text-body hover:text-accent-strong",
                    ].join(" ")}
                  >
                    <span
                      className={[
                        "h-[7px] w-[7px] shrink-0 rounded-pill border",
                        active ? "border-gold-500 bg-gold-500" : "border-line-strong",
                      ].join(" ")}
                    />
                    {bucket.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-3 border-t border-line pt-6">
              <span className={FILTER_LABEL}>Availability</span>
              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(event) => setInStockOnly(event.target.checked)}
                  className={CHECKBOX}
                />
                <span className="font-sans text-sm text-text-body">In Stock Only</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={onSaleOnly}
                  onChange={(event) => setOnSaleOnly(event.target.checked)}
                  className={CHECKBOX}
                />
                <span className="font-sans text-sm text-text-body">On Sale</span>
              </label>
            </div>

            {hasActiveFilters ? (
              <button
                type="button"
                onClick={clearAll}
                className="cursor-pointer self-start border-0 border-b border-line-strong bg-transparent pb-0.5 font-sans text-2xs tracking-caps uppercase text-text-muted transition-colors duration-[160ms] ease-luxe hover:border-gold-500 hover:text-text-accent"
              >
                Clear All Filters
              </button>
            ) : null}
          </aside>

          {/* Results */}
          <div>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setFiltersOpen((value) => !value)}
                  className="hidden cursor-pointer items-center gap-2 rounded-pill border border-line-strong bg-transparent px-4 py-2 font-sans text-2xs tracking-caps uppercase text-text-body max-tablet:inline-flex"
                  aria-expanded={filtersOpen}
                >
                  Filters
                  {activeFilterCount > 0 ? (
                    <span className="grid h-4 w-4 place-items-center rounded-pill bg-noir-900 text-[10px] font-semibold text-gold-200">
                      {activeFilterCount}
                    </span>
                  ) : null}
                  <Icon
                    name="chevronDown"
                    size={13}
                    className={`transition-transform duration-[160ms] ease-luxe ${filtersOpen ? "rotate-180" : ""}`}
                  />
                </button>
                <span className="font-sans text-sm text-text-muted">
                  {hasActiveFilters ? (
                    <>
                      {visible.length} of {total} fragrances
                    </>
                  ) : (
                    <>{total} fragrances</>
                  )}
                </span>
              </div>
              <label className="inline-flex items-center gap-2.5 font-sans text-xs tracking-wide uppercase text-text-muted">
                Sort
                <select
                  className="cursor-pointer rounded-sm border border-line-strong bg-surface-card px-3 py-2 font-sans text-sm text-text-body"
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

            {visible.length === 0 ? (
              <div className="flex flex-col items-center gap-4 py-24 text-center">
                <Icon name="search" size={28} className="text-text-faint" />
                <p className="font-display text-xl text-text-muted">No fragrances match your filters.</p>
                <Button variant="outline" onClick={clearAll}>
                  Clear All Filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-x-6 gap-y-12 max-tablet:grid-cols-3 max-mobile:grid-cols-2">
                {visible.map((product) => (
                  <ProductCard key={product.handle} product={product} compact onAdd={add} />
                ))}
              </div>
            )}
          </div>
        </div>
      </Container>
    </main>
  );
}
