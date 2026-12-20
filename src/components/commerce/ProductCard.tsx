import { memo } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Price } from "@/components/ui/Price";
import { RemoteImage } from "@/components/media/RemoteImage";
import { ROUTES } from "@/constants/routes";
import { discountPercent, isOnSale } from "@/lib/format";
import type { Product } from "@/types/catalog";

export interface ProductCardProps {
  product: Product;
  /** Tighter layout for dense single-row sections. */
  compact?: boolean;
  /** When provided, renders the hover "Add to Cart" affordance. */
  onAdd?: (product: Product) => void;
  className?: string;
}

/**
 * Product tile — sunken-ivory image well, hover cross-fade to the alternate
 * shot, serif title, price lockup, and a quiet add action revealed on hover.
 *
 * Memoised: grids render up to ~120 of these (see ShopView), and `product` /
 * `onAdd` are referentially stable across re-filters, so this skips re-render
 * for every card whose props didn't actually change.
 */
function ProductCardImpl({ product, compact = false, onAdd, className }: ProductCardProps) {
  const { handle, title, brand, price, compareAt, img, imgAlt, soldOut, tagline } = product;
  const onSale = isOnSale(price, compareAt);
  const percent = discountPercent(price, compareAt);
  const href = ROUTES.product(handle);

  return (
    <article className={["group block", className].filter(Boolean).join(" ")}>
      <div className="relative aspect-square overflow-hidden rounded-sm border border-line bg-white">
        {img ? (
          <>
            <RemoteImage
              src={img}
              alt={title}
              fill
              style={{ objectFit: "contain" }}
              className="scale-100 transition-[transform_600ms_var(--ease-luxe)] group-hover:scale-[1.04]"
            />
            {imgAlt ? (
              <RemoteImage
                src={imgAlt}
                alt=""
                fill
                style={{ objectFit: "contain" }}
                className="scale-100 opacity-0 transition-[opacity_280ms_var(--ease-luxe),transform_600ms_var(--ease-luxe)] group-hover:scale-[1.04] group-hover:opacity-100"
              />
            ) : null}
          </>
        ) : (
          <div className="absolute inset-0 grid place-items-center">
            <span className="font-display text-3xl italic text-ivory-300">{title.slice(0, 1)}</span>
          </div>
        )}

        <div className="absolute left-2.5 top-2.5 z-[3] flex gap-1.5">
          {soldOut ? (
            <Badge variant="soldout">Sold Out</Badge>
          ) : onSale ? (
            <Badge variant="sale">{percent}% Off</Badge>
          ) : null}
        </div>

        {/* Full-bleed click target over the image (mouse affordance; the meta
            link below carries the accessible name). */}
        <Link href={href} className="absolute inset-0 z-[2] block" aria-hidden tabIndex={-1} />

        {(product.variants?.length ?? 0) > 1 ? (
          <Link href={href} className="absolute bottom-2.5 left-2.5 right-2.5 z-[3] bg-noir-900 p-3 text-center text-xs text-gold-200">Choose options</Link>
        ) : onAdd ? (
          <button
            type="button"
            className={[
              "absolute bottom-2.5 left-2.5 right-2.5 z-[3] h-[42px] translate-y-1.5 cursor-pointer rounded-xs border-0 bg-noir-900 font-sans text-2xs font-medium tracking-caps uppercase opacity-0 transition-[opacity_280ms_var(--ease-luxe),transform_280ms_var(--ease-luxe)] group-hover:translate-y-0 group-hover:opacity-100",
              soldOut ? "text-text-on-dark-muted cursor-not-allowed" : "text-gold-200",
            ].join(" ")}
            disabled={soldOut}
            onClick={() => onAdd(product)}
          >
            {soldOut ? "Sold Out" : "Add to Cart"}
          </button>
        ) : null}
      </div>

      <Link
        href={href}
        className={[
          "flex flex-col gap-1 pt-3.5 text-center",
          compact ? "gap-0.5 pt-2.5" : "",
        ].join(" ")}
      >
        <span className="font-sans text-2xs tracking-caps uppercase text-text-faint">{brand}</span>
        <span
          className={[
            "font-display font-medium leading-snug text-text-display max-mobile:text-lg",
            compact ? "text-lg" : "text-xl",
          ].join(" ")}
        >
          {title}
        </span>
        {tagline && !compact ? (
          <span className="font-display text-sm italic text-text-muted max-mobile:hidden">{tagline}</span>
        ) : null}
        <Price
          amount={price}
          compareAt={compareAt}
          size={compact ? "sm" : "md"}
          showPercent={false}
          className="mt-0.5 justify-center"
        />
      </Link>
    </article>
  );
}

export const ProductCard = memo(ProductCardImpl);
