import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./Button.module.css";

export type ButtonVariant = "primary" | "outline" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Render light-on-dark for noir surfaces. */
  inverse?: boolean;
  fullWidth?: boolean;
  /** Leading icon node. */
  icon?: ReactNode;
}

/**
 * Brand button — uppercase letterspaced label, near-sharp corners, luxe easing.
 * Hover/press/disabled are handled in CSS (`Button.module.css`).
 */
export function Button({
  variant = "primary",
  size = "md",
  inverse = false,
  fullWidth = false,
  icon,
  children,
  className,
  type = "button",
  ...rest
}: ButtonProps) {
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
    <button type={type} className={classes} {...rest}>
      {icon}
      {children}
    </button>
  );
}
