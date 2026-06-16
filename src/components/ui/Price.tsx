import { discountPercent, formatINR, isOnSale } from "@/lib/format";
import styles from "./Price.module.css";

export type PriceSize = "sm" | "md" | "lg";

export interface PriceProps {
  amount: number;
  compareAt?: number | null;
  size?: PriceSize;
  inverse?: boolean;
  showPercent?: boolean;
  className?: string;
}

/** Price lockup — sale price, struck compare-at, optional “% Off”. */
export function Price({
  amount,
  compareAt = null,
  size = "md",
  inverse = false,
  showPercent = true,
  className,
}: PriceProps) {
  const onSale = isOnSale(amount, compareAt);
  const percent = discountPercent(amount, compareAt);

  return (
    <span
      className={[styles.price, styles[size], inverse ? styles.inverse : null, className]
        .filter(Boolean)
        .join(" ")}
    >
      <span className={[styles.amount, onSale ? styles.onSale : null].filter(Boolean).join(" ")}>
        {formatINR(amount)}
      </span>
      {onSale && compareAt ? <span className={styles.compare}>{formatINR(compareAt)}</span> : null}
      {onSale && showPercent ? <span className={styles.percent}>{percent}% Off</span> : null}
    </span>
  );
}
