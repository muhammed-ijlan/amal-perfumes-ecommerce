"use client";

import type { ReactNode } from "react";
import { CartProvider } from "@/features/cart/CartProvider";

/** Client-side app providers (cart, and any future global context). */
export function Providers({ children }: { children: ReactNode }) {
  return <CartProvider>{children}</CartProvider>;
}
