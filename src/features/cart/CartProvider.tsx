"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CartLine, Product } from "@/types/catalog";

export interface CartContextValue {
  lines: CartLine[];
  count: number;
  subtotal: number;
  isOpen: boolean;
  add: (product: Product, qty?: number) => void;
  setQty: (handle: string, qty: number) => void;
  remove: (handle: string) => void;
  open: () => void;
  close: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "amal-cart";

/**
 * Session cart with localStorage persistence. Hydration is deferred to an effect
 * so server and first client render agree (empty cart) before the stored cart
 * is merged in.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setLines(JSON.parse(raw) as CartLine[]);
    } catch {
      /* ignore malformed storage */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* storage may be unavailable (private mode) — non-fatal */
    }
  }, [lines, hydrated]);

  const add = useCallback((product: Product, qty = 1) => {
    setLines((prev) => {
      const existing = prev.find((line) => line.product.handle === product.handle);
      if (existing) {
        return prev.map((line) =>
          line === existing ? { ...line, qty: line.qty + qty } : line,
        );
      }
      return [...prev, { product, qty }];
    });
    setIsOpen(true);
  }, []);

  const setQty = useCallback((handle: string, qty: number) => {
    setLines((prev) => prev.map((line) => (line.product.handle === handle ? { ...line, qty } : line)));
  }, []);

  const remove = useCallback((handle: string) => {
    setLines((prev) => prev.filter((line) => line.product.handle !== handle));
  }, []);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  const count = useMemo(() => lines.reduce((n, line) => n + line.qty, 0), [lines]);
  const subtotal = useMemo(
    () => lines.reduce((sum, line) => sum + line.product.price * line.qty, 0),
    [lines],
  );

  const value = useMemo<CartContextValue>(
    () => ({ lines, count, subtotal, isOpen, add, setQty, remove, open, close }),
    [lines, count, subtotal, isOpen, add, setQty, remove, open, close],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
