"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { RemoteImage } from "@/components/media/RemoteImage";
import { CATALOG } from "@/data/catalog";
import { ROUTES } from "@/constants/routes";
import styles from "./Footer.module.css";

const { store, brands } = CATALOG;

/** Noir footer: newsletter, brand links, quick links/policies, store info. */
export function Footer() {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);

  const onSubscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (email) setJoined(true);
  };

  return (
    <footer className={styles.footer}>
      <div className={styles.newsletterBand}>
        <div className={styles.newsletter}>
          <div>
            <h2 className={styles.newsletterTitle}>{store.newsletter.title}</h2>
            <p className={styles.newsletterSub}>{store.newsletter.sub}</p>
          </div>
          {joined ? (
            <p className={styles.joined}>Thank you — you&apos;re on the list.</p>
          ) : (
            <form className={styles.form} onSubmit={onSubscribe}>
              <Input
                label="Email"
                inverse
                type="email"
                required
                value={email}
                onChange={setEmail}
                placeholder="you@example.com"
              />
              <Button inverse type="submit" className={styles.subscribe}>
                Subscribe
              </Button>
            </form>
          )}
        </div>
      </div>

      <div className={styles.main}>
        <div>
          <RemoteImage src={store.logo} alt={store.name} className={styles.logo} />
          <p className={styles.blurb}>
            Authentic Oudh, Bakhoor and luxurious perfumes — a trusted name in the fragrance industry.
          </p>
        </div>

        <div className={styles.col}>
          <span className={styles.colTitle}>Our Premium Brand Collection</span>
          {brands.slice(0, 6).map((brand) => (
            <Link key={brand.handle} href={ROUTES.collection(brand.handle)} className={styles.link}>
              {brand.name}
            </Link>
          ))}
        </div>

        <div className={styles.col}>
          <span className={styles.colTitle}>Quick Links</span>
          {store.policies.map((policy) =>
            policy.internal ? (
              <Link key={policy.label} href={ROUTES.contact} className={styles.link}>
                {policy.label}
              </Link>
            ) : (
              <a
                key={policy.label}
                href={policy.url}
                target="_blank"
                rel="noreferrer"
                className={styles.link}
              >
                {policy.label}
              </a>
            ),
          )}
        </div>

        <div className={styles.colInfo}>
          <span className={styles.colTitle}>Visit Us</span>
          <p className={styles.infoText}>{store.address}</p>
          <p className={styles.infoText}>
            {store.whatsapp}
            <br />
            {store.email}
          </p>
          <a href={store.instagramUrl} target="_blank" rel="noreferrer" className={styles.instagram}>
            Instagram {store.instagram}
          </a>
        </div>
      </div>

      <div className={styles.copyrightBar}>
        <p className={styles.copyright}>
          © 2026 {store.name} · All prices in INR · Powered by Shopify · Designed by {store.designedBy}
        </p>
      </div>
    </footer>
  );
}
