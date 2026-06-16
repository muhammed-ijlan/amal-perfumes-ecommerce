import type { ReactNode } from "react";
import styles from "./Badge.module.css";

export type BadgeVariant = "sale" | "soldout" | "gold" | "default";

export interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

/** Commerce status chip — discount, sold out, or a quiet label. */
export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span className={[styles.badge, styles[variant], className].filter(Boolean).join(" ")}>
      {children}
    </span>
  );
}
