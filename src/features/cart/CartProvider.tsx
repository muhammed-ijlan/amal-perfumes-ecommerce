"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useCatalog } from "@/data/catalog-context";
import type { CartSnapshot } from "@/lib/shopify/cart";
import type { CartLine, Product } from "@/types/catalog";

export interface CartContextValue {
  lines: CartLine[];
  count: number;
  subtotal: number;
  isOpen: boolean;
  /** Shopify hosted-checkout URL for the current cart (undefined while empty). */
  checkoutUrl?: string;
  /** True while a cart mutation is in flight. */
  pending: boolean;
  error?: string;
  discountCodes: CartSnapshot["discountCodes"];
  setCodes: (codes: string[]) => void;
  add: (product: Product, qty?: number) => void;
  setQty: (lineId: string, qty: number) => void;
  remove: (lineId: string) => void;
  open: () => void;
  close: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const CART_ID_KEY = "amal-cart-id";

interface CartApiResponse {
  cart?: CartSnapshot | null;
  error?: string;
}

/**
 * Shopify-backed cart. The cart lives at Shopify (Cart API, via /api/cart so
 * the private token stays server-side); the browser persists only the cart id.
 * Line display data (title, imagery, brand) resolves from the live catalogue
 * by handle, and money comes from Shopify's own cart totals.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const catalog = useCatalog();
  const [cart, setCart] = useState<CartSnapshot | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);
  // Guards against out-of-order responses (e.g. rapid qty clicks) — only the
  // latest request's snapshot is applied.
  const seqRef = useRef(0);

  const applyCart = useCallback((snapshot: CartSnapshot | null) => {
    setCart(snapshot);
    try {
      if (snapshot) window.localStorage.setItem(CART_ID_KEY, snapshot.id);
      else window.localStorage.removeItem(CART_ID_KEY);
    } catch {
      /* storage unavailable (private mode) — cart still works for the session */
    }
  }, []);

  // Rehydrate the Shopify cart on mount from the persisted id.
  useEffect(() => {
    let cancelled = false;
    let storedId: string | null = null;
    try {
      storedId = window.localStorage.getItem(CART_ID_KEY);
    } catch {
      /* ignore */
    }
    if (!storedId) return;

    const initialSequence = seqRef.current;
    fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "read", cartId: storedId }),
    })
      .then((res) => res.json() as Promise<CartApiResponse>)
      .then(({ cart: snapshot }) => {
        if (!cancelled && initialSequence === seqRef.current && snapshot !== undefined) applyCart(snapshot);
      })
      .catch(() => {
        /* network hiccup — keep the id, retry next mount */
      });
    return () => {
      cancelled = true;
    };
  }, [applyCart]);

  const mutate = useCallback(
    async (body: Record<string, unknown>) => {
      const seq = ++seqRef.current;
      setError(undefined);
      setPending(true);
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const payload = (await res.json()) as CartApiResponse;
        if (payload.error) throw new Error(payload.error);
        if (seq === seqRef.current && payload.cart !== undefined) applyCart(payload.cart);
      } catch (error) {
        if (seq === seqRef.current) setError("Shopify could not update your cart. Please try again.");
        console.error("[cart]", error);
      } finally {
        if (seq === seqRef.current) setPending(false);
      }
    },
    [applyCart],
  );

  const add = useCallback(
    (product: Product, qty = 1) => {
      if (!product.variantId) {
        console.error(`[cart] product ${product.handle} has no variantId`);
        return;
      }
      setIsOpen(true);
      void mutate({ action: "add", cartId: cart?.id, variantId: product.variantId, qty });
    },
    [cart?.id, mutate],
  );

  const setQty = useCallback(
    (lineId: string, qty: number) => {
      const line = cart?.lines.find((l) => l.lineId === lineId);
      if (!cart || !line) return;
      void mutate({ action: "update", cartId: cart.id, lineId: line.lineId, qty });
    },
    [cart, mutate],
  );

  const remove = useCallback(
    (lineId: string) => {
      const line = cart?.lines.find((l) => l.lineId === lineId);
      if (!cart || !line) return;
      void mutate({ action: "remove", cartId: cart.id, lineId: line.lineId });
    },
    [cart, mutate],
  );

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  // Resolve Shopify lines to full products for display. A line whose product
  // vanished from the store falls back to a minimal stub so the qty/remove
  // controls still work (price comes from Shopify's line total either way).
  const lines = useMemo<CartLine[]>(() => {
    if (!cart) return [];
    return cart.lines.map((line) => {
      const product =
        catalog.products.find((p) => p.handle === line.handle) ??
        ({
          handle: line.handle,
          title: line.handle,
          brand: "",
          variantId: line.variantId,
          price: line.qty ? line.lineTotal / line.qty : 0,
          img: null,
        } satisfies Product);
      const variant = product.variants?.find(v => v.id === line.variantId);
      const display = variant && variant.title !== "Default Title"
        ? { ...product, title: product.title + " · " + variant.title, img: variant.image ?? product.img }
        : product;
      return { product: display, qty: line.qty, lineId: line.lineId, lineTotal: line.lineTotal };
    });
  }, [cart, catalog]);

  const count = cart?.totalQuantity ?? 0;
  const subtotal = cart?.subtotal ?? 0;

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      count,
      subtotal,
      isOpen,
      checkoutUrl: cart?.checkoutUrl,
      discountCodes: cart?.discountCodes ?? [],
      error,
      setCodes: codes => { if (cart) void mutate({ action: "discount", cartId: cart.id, codes }); },
      pending,
      add,
      setQty,
      remove,
      open,
      close,
    }),
    [lines, count, subtotal, isOpen, cart, error, mutate, pending, add, setQty, remove, open, close],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
