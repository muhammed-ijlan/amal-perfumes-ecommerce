import type { ReactNode } from "react";

export type BadgeVariant = "sale" | "soldout" | "gold" | "default";

export interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const VARIANTS: Record<BadgeVariant, string> = {
  sale: "bg-badge-sale-bg text-badge-sale-fg",
  soldout: "bg-badge-soldout-bg text-badge-soldout-fg",
  gold: "bg-transparent text-text-accent border-gold-400",
  default: "bg-transparent text-text-muted border-line-strong",
};

/** Commerce status chip — discount, sold out, or a quiet label. */
export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center rounded-xs border border-transparent px-2.5 py-1 font-sans text-2xs font-medium tracking-caps uppercase leading-[1.4] whitespace-nowrap",
        VARIANTS[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </span>
  );
}
