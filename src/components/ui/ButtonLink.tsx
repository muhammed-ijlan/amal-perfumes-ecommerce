import Link from "next/link";
import type { ReactNode } from "react";
import type { ButtonSize, ButtonVariant } from "./Button";
import styles from "./Button.module.css";

export interface ButtonLinkProps {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  inverse?: boolean;
  fullWidth?: boolean;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  target?: string;
  rel?: string;
}

/** A Next.js link styled identically to {@link Button} (shares Button.module.css). */
export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  inverse = false,
  fullWidth = false,
  icon,
  children,
  className,
  target,
  rel,
}: ButtonLinkProps) {
  const classes = [
    styles.button,
    styles[variant],
    styles[size],
    inverse ? styles.inverse : null,
    fullWidth ? styles.fullWidth : null,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Link href={href} className={classes} target={target} rel={rel}>
      {icon}
      {children}
    </Link>
  );
}
