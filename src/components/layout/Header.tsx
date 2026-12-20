"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { Price } from "@/components/ui/Price";
import { RemoteImage } from "@/components/media/RemoteImage";
import { useCatalog } from "@/data/catalog-context";
import { ROUTES } from "@/constants/routes";
import { ANNOUNCEMENT } from "@/constants/ui";
import { searchProducts } from "@/lib/selectors";
import { useViewport } from "@/lib/hooks/useViewport";
import { useCart } from "@/features/cart/CartProvider";

const GUTTER = "px-[clamp(1rem,4vw,3rem)]";
const NAV_LINK =
  "inline-flex items-center gap-1.5 px-0.5 py-2 whitespace-nowrap border-0 bg-transparent cursor-pointer text-ivory-100 font-sans text-xs font-medium tracking-caps uppercase transition-colors duration-[160ms] ease-luxe hover:text-gold-300";
const ICON_BTN =
  "relative grid h-11 w-11 place-items-center border-0 bg-transparent text-ivory-100 cursor-pointer transition-colors duration-[160ms] ease-luxe hover:text-gold-300";

interface Session {
  signedIn: boolean;
  firstName?: string | null;
  email?: string;
}

/** Gold initial badge shown wherever the customer is signed in. */
function AvatarBadge({ session }: { session: Session }) {
  const initial = (session.firstName?.[0] ?? session.email?.[0] ?? "A").toUpperCase();
  return (
    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-pill bg-gold-500 font-sans text-xs font-semibold text-noir-950">
      {initial}
    </span>
  );
}

/**
 * Sticky noir header: announcement bar, logo, nav with a Brands mega-menu,
 * predictive search overlay, account and cart  -count actions. Collapses to a
 * hamburger menu on mobile.
 */
export function Header() {
  const { isTablet: isMobile } = useViewport();
  const { count, open: openCart } = useCart();
  const catalog = useCatalog();
  const { store, brands } = catalog;
  const newArrivals = <Link href={ROUTES.collection("new-arrivals")} className={NAV_LINK}>New Arrivals</Link>;
  const pathname = usePathname();

  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [brandsOpen, setBrandsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [session, setSession] = useState<Session | null>(null);

  const results = useMemo(() => searchProducts(catalog, query, 5), [catalog, query]);

  // Session probe — null while loading keeps the neutral icon (no flicker).
  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: Session) => {
        if (active) setSession(data);
      })
      .catch(() => {
        if (active) setSession({ signedIn: false });
      });
    return () => {
      active = false;
    };
  }, []);

  // Close every overlay whenever the route changes.
  useEffect(() => {
    setSearchOpen(false);
    setMenuOpen(false);
    setBrandsOpen(false);
    setQuery("");
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50">
      <div className="overflow-hidden text-ellipsis whitespace-nowrap bg-noir-800 px-4 py-[7px] text-center font-sans text-2xs tracking-caps uppercase text-gold-200">
        {store.announcement || (isMobile ? ANNOUNCEMENT.compact : ANNOUNCEMENT.full)}
      </div>

      <div
        className="border-b border-line-on-dark bg-[rgba(20,16,10,0.92)] backdrop-blur-md"
        onMouseLeave={() => setBrandsOpen(false)}
      >
        <div
          className={`mx-auto flex h-[72px] max-w-[1320px] items-center gap-7 max-mobile:gap-2 ${GUTTER}`}
        >
          {isMobile ? (
            <button
              type="button"
              className={ICON_BTN}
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

          <Link
            href={ROUTES.home}
            className="mr-2 cursor-pointer max-mobile:mr-0"
            aria-label={store.name}
          >
            <RemoteImage
              src={store.logo}
              alt={store.name}
              className="h-11 [filter:invert(1)_hue-rotate(180deg)] [mix-blend-mode:screen] max-mobile:h-9"
              priority
            />
          </Link>

          {!isMobile ? (
            <nav className="flex items-center gap-6 max-tablet:hidden">
              <Link href={ROUTES.home} className={NAV_LINK}>
                Home
              </Link>
              <Link href={ROUTES.shop} className={NAV_LINK}>
                Shop All
              </Link>
              <Link
                href={ROUTES.brands}
                className={NAV_LINK}
                onMouseEnter={() => setBrandsOpen(true)}
              >
                Brands <Icon name="chevronDown" size={13} />
              </Link>
              {newArrivals}
            <Link href={ROUTES.about} className={NAV_LINK}>
                About
              </Link>
              <Link href={ROUTES.contact} className={NAV_LINK}>
                Contact Us
              </Link>
            </nav>
          ) : null}

          <div className="ml-auto flex items-center gap-0.5">
            <button
              type="button"
              className={ICON_BTN}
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
              session?.signedIn ? (
                <Link
                  href={ROUTES.account}
                  className="ml-1 inline-flex h-11 cursor-pointer items-center gap-2 px-1.5 text-ivory-100 transition-colors duration-[160ms] ease-luxe hover:text-gold-300"
                  title="My Account"
                >
                  <AvatarBadge session={session} />
                  <span className="max-w-[12ch] overflow-hidden text-ellipsis whitespace-nowrap font-sans text-xs font-medium tracking-caps uppercase">
                    {session.firstName || "Account"}
                  </span>
                </Link>
              ) : session ? (
                <a
                  href={ROUTES.login}
                  className="ml-1 inline-flex h-9 cursor-pointer items-center gap-2 self-center rounded-pill border border-gold-500/60 px-4 font-sans text-xs font-medium tracking-caps uppercase text-gold-200 transition-colors duration-[160ms] ease-luxe hover:border-gold-300 hover:text-gold-300"
                >
                  <Icon name="user" size={15} />
                  Sign In
                </a>
              ) : (
                <span className={ICON_BTN} aria-hidden>
                  <Icon name="user" size={20} />
                </span>
              )
            ) : null}
            <button
              type="button"
              className={ICON_BTN}
              aria-label="Cart"
              onClick={openCart}
            >
              <Icon name="bag" size={20} />
              {count ? (
                <span className="absolute right-0.5 top-1 grid h-4 min-w-4 place-items-center rounded-pill bg-gold-500 px-1 font-sans text-[10px] font-semibold text-noir-950">
                  {count}
                </span>
              ) : null}
            </button>
          </div>
        </div>

        {menuOpen && isMobile ? (
          <nav
            className={`absolute inset-x-0 top-full max-h-[calc(100dvh-104px)] overflow-y-auto overscroll-contain flex flex-col border-t border-line-on-dark bg-noir-950 pb-[18px] pt-2.5 ${GUTTER}`}
          >
            {session?.signedIn ? (
              <Link
                href={ROUTES.account}
                className="mb-1.5 flex items-center gap-2.5 border-b border-line-on-dark pb-3 pt-1 text-ivory-100"
              >
                <AvatarBadge session={session} />
                <span className="flex flex-col">
                  <span className="font-sans text-xs font-medium tracking-caps uppercase">
                    {session.firstName || "My Account"}
                  </span>
                  <span className="font-sans text-2xs text-text-on-dark-muted">
                    View account &amp; orders
                  </span>
                </span>
              </Link>
            ) : session ? (
              <a
                href={ROUTES.login}
                className="mb-1.5 flex items-center gap-2.5 border-b border-line-on-dark pb-3 pt-1 font-sans text-xs font-medium tracking-caps uppercase text-gold-200"
              >
                <Icon name="user" size={16} />
                Sign In
              </a>
            ) : null}
            <Link href={ROUTES.home} className={NAV_LINK}>
              Home
            </Link>
            <Link href={ROUTES.shop} className={NAV_LINK}>
              Shop All
            </Link>
            {newArrivals}
            <Link href={ROUTES.about} className={NAV_LINK}>
              About
            </Link>
            <Link href={ROUTES.contact} className={NAV_LINK}>
              Contact Us
            </Link>
            <span className="mb-1 mt-3 font-sans text-2xs tracking-caps uppercase text-gold-300">
              Brands
            </span>
            <Link href={ROUTES.brands} className={NAV_LINK}>
              All Brands
            </Link>
            <div className="grid grid-cols-2 gap-x-[18px]">
              {brands.map((brand) => (
                <Link
                  key={brand.handle}
                  href={ROUTES.collection(brand.handle)}
                  className="py-[9px] font-display text-base text-ivory-100"
                >
                  {brand.name}
                </Link>
              ))}
            </div>
          </nav>
        ) : null}

        {brandsOpen && !isMobile ? (
          <div className="absolute inset-x-0 top-full max-h-[calc(100dvh-104px)] overflow-y-auto overscroll-contain border-t border-line-on-dark bg-noir-950">
            <div
              className={`mx-auto grid max-w-[1320px] grid-cols-5 gap-x-6 gap-y-2.5 pb-6 pt-5 ${GUTTER}`}
            >
              <Link
                href={ROUTES.brands}
                className="py-1.5 font-sans text-2xs font-medium tracking-caps uppercase text-gold-300"
              >
                View All Brands →
              </Link>
              {brands.map((brand) => (
                <Link
                  key={brand.handle}
                  href={ROUTES.collection(brand.handle)}
                  className="py-1.5 font-display text-lg text-ivory-100 transition-colors duration-[160ms] ease-luxe hover:text-gold-300"
                >
                  {brand.name}
                </Link>
              ))}
            </div>
          </div>
        ) : null}

        {searchOpen ? (
          <div className="absolute inset-x-0 top-full max-h-[calc(100dvh-104px)] overflow-y-auto overscroll-contain border-t border-line-on-dark bg-noir-950">
            <div className={`mx-auto max-w-[720px] pb-6 pt-5 ${GUTTER}`}>
              <div className="flex items-center gap-3 border-b border-line-on-dark">
                <Icon
                  name="search"
                  size={18}
                  className="text-text-on-dark-muted"
                />
                <input
                  autoFocus
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search fragrances, brands…"
                  className="min-w-0 flex-1 border-0 bg-transparent py-3 font-sans text-lg text-ivory-50 outline-none placeholder:text-text-on-dark-muted"
                  aria-label="Search fragrances and brands"
                />
                <button
                  type="button"
                  className="border-0 bg-transparent text-text-on-dark-muted cursor-pointer"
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
                <div className="flex flex-col pt-2">
                  {results.map((product) => (
                    <Link
                      key={product.handle}
                      href={ROUTES.product(product.handle)}
                      className="flex items-center gap-3.5 border-b border-line-on-dark px-0.5 py-2.5 text-left cursor-pointer"
                    >
                      <span className="relative h-12 w-10 shrink-0 overflow-hidden rounded-xs bg-noir-800">
                        {product.img ? (
                          <RemoteImage src={product.img} alt="" fill />
                        ) : null}
                      </span>
                      <span className="font-display text-lg text-ivory-50">
                        {product.title}
                      </span>
                      <span className="font-sans text-2xs tracking-caps uppercase text-text-on-dark-muted">
                        {product.brand}
                      </span>
                      <Price
                        amount={product.price}
                        compareAt={product.compareAt}
                        inverse
                        showPercent={false}
                        className="ml-auto"
                      />
                    </Link>
                  ))}
                </div>
              ) : query ? (
                <p className="px-0.5 py-4 font-sans text-sm text-text-on-dark-muted">
                  No matches in the captured catalog.
                </p>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}
