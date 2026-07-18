"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { RemoteImage } from "@/components/media/RemoteImage";
import { formatINR } from "@/lib/format";
import { useCart } from "./CartProvider";

/** Slide-over cart — lines, qty steppers, subtotal; checkout hands off to
 *  Shopify's hosted checkout (the cart itself lives at Shopify). */
export function CartDrawer() {
  const { lines, count, subtotal, isOpen, checkoutUrl, pending, setQty, remove, close } = useCart();

  // Lock body scroll + close on Escape while open.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, close]);

  return (
    <div
      className={[
        "fixed inset-0 z-[100] overflow-hidden",
        isOpen ? "pointer-events-auto" : "pointer-events-none",
      ].join(" ")}
      data-open={isOpen}
      aria-hidden={!isOpen}
    >
      <div
        className={[
          "absolute inset-0 bg-[rgba(20,16,10,0.5)] transition-[opacity_280ms_var(--ease-luxe)]",
          isOpen ? "opacity-100" : "opacity-0",
        ].join(" ")}
        onClick={close}
      />
      <aside
        className={[
          "absolute inset-y-0 right-0 flex w-[420px] max-w-[92vw] flex-col bg-surface-card shadow-overlay transition-[transform_280ms_var(--ease-luxe)]",
          isOpen ? "translate-x-0" : "translate-x-full",
        ].join(" ")}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
      >
        <header className="flex items-center justify-between border-b border-line px-6 py-[18px]">
          <h2 className="text-xl">Your Cart{count ? ` (${count})` : ""}</h2>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center bg-transparent text-text-muted cursor-pointer"
            onClick={close}
            aria-label="Close cart"
          >
            <Icon name="x" size={20} />
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-[18px] p-8 text-center">
            <Icon name="bag" size={32} className={pending ? "text-gold-500" : "text-text-faint"} />
            <h3 className="text-2xl">{pending ? "Adding to cart…" : "Your cart is empty"}</h3>
            <p className="text-sm text-text-muted">Have an account? Log in to check out faster.</p>
            <Button onClick={close}>Continue Shopping</Button>
          </div>
        ) : (
          <>
            <div
              className={[
                "flex-1 overflow-y-auto px-6 py-2 transition-[opacity_160ms_var(--ease-luxe)]",
                pending ? "opacity-60" : "opacity-100",
              ].join(" ")}
              aria-busy={pending}
            >
              {lines.map((line) => (
                <div key={line.product.handle} className="flex gap-4 border-b border-line py-[18px]">
                  <div className="relative grid h-[88px] w-[72px] flex-shrink-0 place-items-center overflow-hidden rounded-xs border border-line bg-surface-sunken">
                    {line.product.img ? (
                      <RemoteImage src={line.product.img} alt="" fill />
                    ) : (
                      <span className="font-display italic text-xl text-ivory-300">
                        {line.product.title.slice(0, 1)}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-1.5">
                    <div className="flex justify-between gap-3">
                      <span className="font-display text-lg text-text-display">{line.product.title}</span>
                      <span className="font-sans text-sm">
                        {formatINR(line.lineTotal ?? line.product.price * line.qty)}
                      </span>
                    </div>
                    <span className="font-sans text-2xs tracking-caps uppercase text-text-faint">
                      {line.product.brand}
                    </span>
                    <div className="mt-1 flex items-center justify-between">
                      <QuantityStepper
                        value={line.qty}
                        onChange={(value) => setQty(line.product.handle, value)}
                        className="origin-left scale-[0.85]"
                      />
                      <button
                        type="button"
                        className="border-b border-line bg-transparent px-0 py-1 font-sans text-2xs tracking-wide uppercase text-text-faint cursor-pointer"
                        onClick={() => remove(line.product.handle)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-3.5 border-t border-line bg-surface-page px-6 pb-6 pt-5">
              <div className="flex items-baseline justify-between">
                <span className="font-sans text-xs tracking-caps uppercase text-text-muted">Subtotal</span>
                <span className="font-display text-2xl text-text-display">{formatINR(subtotal)}</span>
              </div>
              <p className="font-sans text-2xs text-text-faint">
                Shipping, taxes and discount codes calculated at Shopify checkout. COD available.
              </p>
              <Button
                size="lg"
                fullWidth
                disabled={!checkoutUrl || pending}
                onClick={() => {
                  if (checkoutUrl) window.location.assign(checkoutUrl);
                }}
              >
                Checkout
              </Button>
              <Button variant="ghost" size="sm" fullWidth onClick={close}>
                Continue Shopping
              </Button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
