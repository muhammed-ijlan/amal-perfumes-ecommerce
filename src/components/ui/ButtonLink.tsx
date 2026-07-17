import Link from "next/link";
import type { ReactNode } from "react";
import { buttonClasses, type ButtonSize, type ButtonVariant } from "./Button";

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

/** A Next.js link styled identically to {@link Button}. */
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
  return (
    <Link
      href={href}
      className={buttonClasses({ variant, size, inverse, fullWidth, className })}
      target={target}
      rel={rel}
    >
      {icon}
      {children}
    </Link>
  );
}
