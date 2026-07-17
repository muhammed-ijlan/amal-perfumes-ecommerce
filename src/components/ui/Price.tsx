import { discountPercent, formatINR, isOnSale } from "@/lib/format";

export type PriceSize = "sm" | "md" | "lg";

export interface PriceProps {
  amount: number;
  compareAt?: number | null;
  size?: PriceSize;
  inverse?: boolean;
  showPercent?: boolean;
  className?: string;
}

const WRAP_SIZE: Record<PriceSize, string> = {
  sm: "gap-2 font-sans",
  md: "gap-2 font-sans",
  lg: "gap-3.5 font-display",
};

const AMOUNT_SIZE: Record<PriceSize, string> = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-2xl",
};

const COMPARE_SIZE: Record<PriceSize, string> = {
  sm: "text-sm",
  md: "text-sm",
  lg: "text-base",
};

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
      className={["inline-flex items-baseline", WRAP_SIZE[size], className].filter(Boolean).join(" ")}
    >
      <span
        className={[
          "font-medium",
          AMOUNT_SIZE[size],
          onSale ? "text-price-sale" : inverse ? "text-text-on-dark" : "text-price",
        ].join(" ")}
      >
        {formatINR(amount)}
      </span>
      {onSale && compareAt ? (
        <span
          className={[
            "font-sans line-through",
            COMPARE_SIZE[size],
            inverse ? "text-text-on-dark-muted" : "text-price-compare",
          ].join(" ")}
        >
          {formatINR(compareAt)}
        </span>
      ) : null}
      {onSale && showPercent ? (
        <span className="font-sans text-2xs font-medium tracking-wide uppercase text-text-accent">
          {percent}% Off
        </span>
      ) : null}
    </span>
  );
}
