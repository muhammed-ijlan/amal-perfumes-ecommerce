"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import type { FaqItem } from "@/types/catalog";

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
    <div
      className={["border-t", inverse ? "border-line-on-dark" : "border-line", className]
        .filter(Boolean)
        .join(" ")}
    >
      {items.map((item, index) => {
        const isOpen = open === index;
        return (
          <div key={item.q} className={["border-b", inverse ? "border-line-on-dark" : "border-line"].join(" ")}>
            <button
              type="button"
              className={[
                "flex w-full items-center justify-between gap-4 px-0.5 py-[18px] text-left border-0 bg-transparent cursor-pointer font-display text-xl font-medium",
                inverse ? "text-text-on-dark" : "text-text-display",
              ].join(" ")}
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? -1 : index)}
            >
              {item.q}
              <span
                className={[
                  "inline-flex text-text-accent transition-transform duration-[280ms] ease-luxe",
                  isOpen ? "rotate-45" : "",
                ].join(" ")}
              >
                <Icon name="plus" size={18} />
              </span>
            </button>
            <div
              className={[
                "grid grid-rows-[0fr] transition-[grid-template-rows] duration-[280ms] ease-luxe",
                isOpen ? "grid-rows-[1fr]" : "",
              ].join(" ")}
            >
              <div className="overflow-hidden">
                <p
                  className={[
                    "max-w-[62ch] px-0.5 pb-5 font-sans text-base leading-normal",
                    inverse ? "text-text-on-dark-muted" : "text-text-muted",
                  ].join(" ")}
                >
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
