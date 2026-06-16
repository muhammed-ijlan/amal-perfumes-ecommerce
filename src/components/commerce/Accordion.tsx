"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import type { FaqItem } from "@/types/catalog";
import styles from "./Accordion.module.css";

export interface AccordionProps {
  items: FaqItem[];
  /** Index open on mount; pass -1 for all-closed. */
  defaultOpen?: number;
  inverse?: boolean;
  className?: string;
}

/** FAQ / details accordion — hairline rows, serif questions, single open. */
export function Accordion({ items, defaultOpen = 0, inverse = false, className }: AccordionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className={[styles.accordion, inverse ? styles.inverse : null, className].filter(Boolean).join(" ")}>
      {items.map((item, index) => {
        const isOpen = open === index;
        return (
          <div key={item.q} className={styles.row}>
            <button
              type="button"
              className={styles.trigger}
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? -1 : index)}
            >
              {item.q}
              <span className={[styles.indicator, isOpen ? styles.open : null].filter(Boolean).join(" ")}>
                <Icon name="plus" size={18} />
              </span>
            </button>
            <div className={[styles.panel, isOpen ? styles.panelOpen : null].filter(Boolean).join(" ")}>
              <div className={styles.panelInner}>
                <p className={styles.answer}>{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
