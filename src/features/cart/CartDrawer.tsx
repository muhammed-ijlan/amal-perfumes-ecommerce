"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { RemoteImage } from "@/components/media/RemoteImage";
import { formatINR } from "@/lib/format";
import { useCart } from "./CartProvider";
import styles from "./CartDrawer.module.css";

/** Slide-over cart — lines, qty steppers, subtotal, checkout; empty state preserved. */
export function CartDrawer() {
  const { lines, count, subtotal, isOpen, setQty, remove, close } = useCart();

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
    <div className={styles.root} data-open={isOpen} aria-hidden={!isOpen}>
      <div className={styles.scrim} onClick={close} />
      <aside className={styles.drawer} role="dialog" aria-modal="true" aria-label="Shopping cart">
        <header className={styles.head}>
          <h2 className={styles.title}>Your Cart{count ? ` (${count})` : ""}</h2>
          <button type="button" className={styles.closeBtn} onClick={close} aria-label="Close cart">
            <Icon name="x" size={20} />
          </button>
        </header>

        {lines.length === 0 ? (
          <div className={styles.empty}>
            <Icon name="bag" size={32} className={styles.emptyIcon} />
            <h3 className={styles.emptyTitle}>Your cart is empty</h3>
            <p className={styles.emptyText}>Have an account? Log in to check out faster.</p>
            <Button onClick={close}>Continue Shopping</Button>
          </div>
        ) : (
          <>
            <div className={styles.lines}>
              {lines.map((line) => (
                <div key={line.product.handle} className={styles.line}>
                  <div className={styles.thumb}>
                    {line.product.img ? (
                      <RemoteImage src={line.product.img} alt="" fill />
                    ) : (
                      <span className={styles.thumbMono}>{line.product.title.slice(0, 1)}</span>
                    )}
                  </div>
                  <div className={styles.lineBody}>
                    <div className={styles.lineTop}>
                      <span className={styles.lineTitle}>{line.product.title}</span>
                      <span className={styles.lineTotal}>
                        {formatINR(line.product.price * line.qty)}
                      </span>
                    </div>
                    <span className={styles.lineBrand}>{line.product.brand}</span>
                    <div className={styles.lineControls}>
                      <QuantityStepper
                        value={line.qty}
                        onChange={(value) => setQty(line.product.handle, value)}
                        className={styles.stepper}
                      />
                      <button
                        type="button"
                        className={styles.remove}
                        onClick={() => remove(line.product.handle)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.summary}>
              <div className={styles.summaryRow}>
                <span className={styles.summaryLabel}>Subtotal</span>
                <span className={styles.summaryTotal}>{formatINR(subtotal)}</span>
              </div>
              <p className={styles.summaryNote}>
                Shipping, taxes and discount codes calculated at Shopify checkout. COD available.
              </p>
              <Button size="lg" fullWidth>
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
