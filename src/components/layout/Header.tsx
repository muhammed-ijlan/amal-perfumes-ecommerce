"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { Price } from "@/components/ui/Price";
import { RemoteImage } from "@/components/media/RemoteImage";
import { CATALOG } from "@/data/catalog";
import { ROUTES } from "@/constants/routes";
import { ANNOUNCEMENT } from "@/constants/ui";
import { searchProducts } from "@/lib/selectors";
import { useViewport } from "@/lib/hooks/useViewport";
import { useCart } from "@/features/cart/CartProvider";
import styles from "./Header.module.css";

const { store, brands } = CATALOG;

/**
 * Sticky noir header: announcement bar, logo, nav with a Brands mega-menu,
 * predictive search overlay, account and cart-count actions. Collapses to a
 * hamburger menu on mobile.
 */
export function Header() {
  const { isMobile } = useViewport();
  const { count, open: openCart } = useCart();
  const pathname = usePathname();

  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [brandsOpen, setBrandsOpen] = useState(false);
  const [query, setQuery] = useState("");

  const results = useMemo(() => searchProducts(query, 5), [query]);

  // Close every overlay whenever the route changes.
  useEffect(() => {
    setSearchOpen(false);
    setMenuOpen(false);
    setBrandsOpen(false);
    setQuery("");
  }, [pathname]);

  return (
    <header className={styles.header}>
      <div className={styles.announce}>{isMobile ? ANNOUNCEMENT.compact : ANNOUNCEMENT.full}</div>

      <div className={styles.bar} onMouseLeave={() => setBrandsOpen(false)}>
        <div className={styles.barInner}>
          {isMobile ? (
            <button
              type="button"
              className={styles.iconBtn}
              aria-label="Menu"
              aria-expanded={menuOpen}
              onClick={() => {
                setMenuOpen((value) => !value);
                setSearchOpen(false);
              }}
            >
              <Icon name="menu" size={20} />
            </button>
          ) : null}

          <Link href={ROUTES.home} className={styles.logoLink} aria-label={store.name}>
            <RemoteImage src={store.logo} alt={store.name} className={styles.logo} priority />
          </Link>

          {!isMobile ? (
            <nav className={styles.nav}>
              <Link href={ROUTES.home} className={styles.navLink}>
                Home
              </Link>
              <Link
                href={ROUTES.brands}
                className={styles.navLink}
                onMouseEnter={() => setBrandsOpen(true)}
              >
                Brands <Icon name="chevronDown" size={13} />
              </Link>
              <Link href={ROUTES.about} className={styles.navLink}>
                About
              </Link>
              <Link href={ROUTES.contact} className={styles.navLink}>
                Contact Us
              </Link>
            </nav>
          ) : null}

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.iconBtn}
              aria-label="Search"
              aria-expanded={searchOpen}
              onClick={() => {
                setSearchOpen((value) => !value);
                setMenuOpen(false);
              }}
            >
              <Icon name="search" size={20} />
            </button>
            {!isMobile ? (
              <button type="button" className={styles.iconBtn} aria-label="Account" title="Account">
                <Icon name="user" size={20} />
              </button>
            ) : null}
            <button type="button" className={styles.iconBtn} aria-label="Cart" onClick={openCart}>
              <Icon name="bag" size={20} />
              {count ? <span className={styles.badge}>{count}</span> : null}
            </button>
          </div>
        </div>

        {menuOpen && isMobile ? (
          <nav className={styles.mobileMenu}>
            <Link href={ROUTES.home} className={styles.navLink}>
              Home
            </Link>
            <Link href={ROUTES.about} className={styles.navLink}>
              About
            </Link>
            <Link href={ROUTES.contact} className={styles.navLink}>
              Contact Us
            </Link>
            <span className={styles.mobileBrandsTitle}>Brands</span>
            <Link href={ROUTES.brands} className={styles.navLink}>
              All Brands
            </Link>
            <div className={styles.mobileBrandGrid}>
              {brands.map((brand) => (
                <Link
                  key={brand.handle}
                  href={ROUTES.collection(brand.handle)}
                  className={styles.mobileBrandBtn}
                >
                  {brand.name}
                </Link>
              ))}
            </div>
          </nav>
        ) : null}

        {brandsOpen && !isMobile ? (
          <div className={styles.dropdown}>
            <div className={styles.dropdownInner}>
              <Link href={ROUTES.brands} className={styles.dropdownAllLink}>
                View All Brands →
              </Link>
              {brands.map((brand) => (
                <Link
                  key={brand.handle}
                  href={ROUTES.collection(brand.handle)}
                  className={styles.dropdownBrand}
                >
                  {brand.name}
                </Link>
              ))}
            </div>
          </div>
        ) : null}

        {searchOpen ? (
          <div className={styles.search}>
            <div className={styles.searchInner}>
              <div className={styles.searchField}>
                <Icon name="search" size={18} className={styles.searchFieldIcon} />
                <input
                  autoFocus
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search fragrances, brands…"
                  className={styles.searchInput}
                  aria-label="Search fragrances and brands"
                />
                <button
                  type="button"
                  className={styles.searchClose}
                  onClick={() => {
                    setSearchOpen(false);
                    setQuery("");
                  }}
                  aria-label="Close search"
                >
                  <Icon name="x" size={18} />
                </button>
              </div>

              {results.length > 0 ? (
                <div className={styles.results}>
                  {results.map((product) => (
                    <Link
                      key={product.handle}
                      href={ROUTES.product(product.handle)}
                      className={styles.resultRow}
                    >
                      <span className={styles.resultThumb}>
                        {product.img ? <RemoteImage src={product.img} alt="" fill /> : null}
                      </span>
                      <span className={styles.resultTitle}>{product.title}</span>
                      <span className={styles.resultBrand}>{product.brand}</span>
                      <Price
                        amount={product.price}
                        compareAt={product.compareAt}
                        inverse
                        showPercent={false}
                        className={styles.resultPrice}
                      />
                    </Link>
                  ))}
                </div>
              ) : query ? (
                <p className={styles.noResults}>No matches in the captured catalog.</p>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}
