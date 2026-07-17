"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { RemoteImage } from "@/components/media/RemoteImage";
import { CATALOG } from "@/data/catalog";
import { useCatalog } from "@/data/catalog-context";
import { ROUTES } from "@/constants/routes";

const { store } = CATALOG;

const GUTTER = "px-[clamp(1rem,4vw,3rem)]";
const LINK =
  "whitespace-nowrap py-1 font-sans text-sm leading-[1.5] text-text-on-dark-muted transition-colors duration-[160ms] ease-luxe hover:text-gold-300";
const COL_TITLE = "mb-4 font-sans text-2xs font-medium tracking-caps uppercase text-gold-300";

/** Noir footer: newsletter, brand links, quick links/policies, store info. */
export function Footer() {
  const { brands } = useCatalog();
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);

  const onSubscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (email) setJoined(true);
  };

  return (
    <footer className="bg-surface-inverse text-text-on-dark">
      <div className="border-b border-line-on-dark">
        <div
          className={`mx-auto grid max-w-[1320px] grid-cols-[1.2fr_1fr] items-center gap-12 py-16 max-tablet:grid-cols-1 max-tablet:gap-6 ${GUTTER}`}
        >
          <div>
            <h2 className="text-2xl text-ivory-50">{store.newsletter.title}</h2>
            <p className="mt-2 text-sm text-text-on-dark-muted">{store.newsletter.sub}</p>
          </div>
          {joined ? (
            <p className="font-display text-xl text-gold-300">Thank you — you&apos;re on the list.</p>
          ) : (
            <form className="flex flex-wrap items-end gap-4" onSubmit={onSubscribe}>
              <Input
                label="Email"
                inverse
                type="email"
                required
                value={email}
                onChange={setEmail}
                placeholder="you@example.com"
              />
              <Button inverse type="submit" className="shrink-0">
                Subscribe
              </Button>
            </form>
          )}
        </div>
      </div>

      <div
        className={`mx-auto grid max-w-[1320px] grid-cols-[1.4fr_1fr_1fr_1.2fr] gap-12 py-16 max-tablet:grid-cols-2 max-mobile:grid-cols-1 max-mobile:gap-8 ${GUTTER}`}
      >
        <div>
          <RemoteImage
            src={store.logo}
            alt={store.name}
            className="mb-[18px] h-14 [filter:invert(1)_hue-rotate(180deg)] [mix-blend-mode:screen]"
          />
          <p className="max-w-[32ch] text-sm leading-normal text-text-on-dark-muted">
            Authentic Oudh, Bakhoor and luxurious perfumes — a trusted name in the fragrance industry.
          </p>
        </div>

        <div className="flex flex-col">
          <span className={COL_TITLE}>Our Premium Brand Collection</span>
          {brands.slice(0, 6).map((brand) => (
            <Link key={brand.handle} href={ROUTES.collection(brand.handle)} className={LINK}>
              {brand.name}
            </Link>
          ))}
        </div>

        <div className="flex flex-col">
          <span className={COL_TITLE}>Quick Links</span>
          {store.policies.map((policy) =>
            policy.internal ? (
              <Link key={policy.label} href={ROUTES.contact} className={LINK}>
                {policy.label}
              </Link>
            ) : (
              <a key={policy.label} href={policy.url} target="_blank" rel="noreferrer" className={LINK}>
                {policy.label}
              </a>
            ),
          )}
        </div>

        <div className="flex flex-col gap-2">
          <span className={COL_TITLE}>Visit Us</span>
          <p className="text-sm leading-normal text-text-on-dark-muted">{store.address}</p>
          <p className="text-sm leading-normal text-text-on-dark-muted">
            {store.whatsapp}
            <br />
            {store.email}
          </p>
          <a href={store.instagramUrl} target="_blank" rel="noreferrer" className="font-sans text-sm text-gold-300">
            Instagram {store.instagram}
          </a>
        </div>
      </div>

      <div className="border-t border-line-on-dark">
        <p className={`mx-auto max-w-[1320px] py-[18px] font-sans text-2xs tracking-wide text-text-on-dark-muted ${GUTTER}`}>
          © 2026 {store.name} · All prices in INR · Powered by Shopify · Designed by {store.designedBy}
        </p>
      </div>
    </footer>
  );
}
