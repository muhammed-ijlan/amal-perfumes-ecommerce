import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Price } from "@/components/ui/Price";
import { RemoteImage } from "@/components/media/RemoteImage";
import { ROUTES } from "@/constants/routes";
import { discountPercent, isOnSale } from "@/lib/format";
import type { Product } from "@/types/catalog";
import styles from "./ProductCard.module.css";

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
 */
export function ProductCard({ product, compact = false, onAdd, className }: ProductCardProps) {
  const { handle, title, brand, price, compareAt, img, imgAlt, soldOut, tagline } = product;
  const onSale = isOnSale(price, compareAt);
  const percent = discountPercent(price, compareAt);
  const href = ROUTES.product(handle);

  return (
    <article className={[styles.card, compact ? styles.compact : null, className].filter(Boolean).join(" ")}>
      <div className={styles.well}>
        {img ? (
          <>
            <RemoteImage src={img} alt={title} fill className={styles.image} />
            {imgAlt ? (
              <RemoteImage src={imgAlt} alt="" fill className={`${styles.image} ${styles.imageAlt}`} />
            ) : null}
          </>
        ) : (
          <div className={styles.placeholder}>
            <span className={styles.monogram}>{title.slice(0, 1)}</span>
          </div>
        )}

        <div className={styles.badges}>
          {soldOut ? (
            <Badge variant="soldout">Sold Out</Badge>
          ) : onSale ? (
            <Badge variant="sale">{percent}% Off</Badge>
          ) : null}
        </div>

        {/* Full-bleed click target over the image (mouse affordance; the meta
            link below carries the accessible name). */}
        <Link href={href} className={styles.cover} aria-hidden tabIndex={-1} />

        {onAdd ? (
          <button
            type="button"
            className={[styles.add, soldOut ? styles.soldOut : null].filter(Boolean).join(" ")}
            disabled={soldOut}
            onClick={() => onAdd(product)}
          >
            {soldOut ? "Sold Out" : "Add to Cart"}
          </button>
        ) : null}
      </div>

      <Link href={href} className={styles.meta}>
        <span className={styles.brand}>{brand}</span>
        <span className={styles.title}>{title}</span>
        {tagline && !compact ? <span className={styles.tagline}>{tagline}</span> : null}
        <Price
          amount={price}
          compareAt={compareAt}
          size={compact ? "sm" : "md"}
          showPercent={false}
          className={styles.price}
        />
      </Link>
    </article>
  );
}
