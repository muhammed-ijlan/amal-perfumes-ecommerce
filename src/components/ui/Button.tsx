import type { ButtonHTMLAttributes, ReactNode } from "react";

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

const BASE =
  "inline-flex items-center justify-center gap-2.5 border border-transparent rounded-sm font-sans font-medium tracking-caps uppercase whitespace-nowrap cursor-pointer transition-[background-color,color,border-color,transform] duration-[160ms] ease-luxe active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100";

const SIZES: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-2xs",
  md: "h-[46px] px-7 text-xs",
  lg: "h-14 px-10 text-sm",
};

const VARIANTS: Record<"normal" | "inverse", Record<ButtonVariant, string>> = {
  normal: {
    primary:
      "bg-noir-900 text-ivory-50 border-noir-900 enabled:hover:bg-noir-700 enabled:hover:text-gold-200 enabled:hover:border-noir-700",
    outline:
      "bg-transparent text-noir-900 border-line-strong enabled:hover:bg-noir-900 enabled:hover:text-ivory-50 enabled:hover:border-noir-900",
    ghost: "bg-transparent text-noir-900 border-transparent enabled:hover:text-gold-600",
  },
  inverse: {
    primary:
      "bg-ivory-50 text-noir-900 border-ivory-50 enabled:hover:bg-gold-300 enabled:hover:text-noir-950 enabled:hover:border-gold-300",
    outline:
      "bg-transparent text-ivory-50 border-line-on-dark enabled:hover:bg-ivory-50 enabled:hover:text-noir-900 enabled:hover:border-ivory-50",
    ghost: "bg-transparent text-ivory-50 border-transparent enabled:hover:text-gold-300",
  },
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  inverse = false,
  fullWidth = false,
  className,
}: Pick<ButtonProps, "variant" | "size" | "inverse" | "fullWidth" | "className">) {
  return [
    BASE,
    SIZES[size],
    VARIANTS[inverse ? "inverse" : "normal"][variant],
    fullWidth ? "w-full" : null,
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * Brand button — uppercase letterspaced label, near-sharp corners, luxe easing.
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
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, inverse, fullWidth, className })}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}
