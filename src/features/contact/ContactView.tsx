"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Container } from "@/components/layout/Container";
import { ROUTES } from "@/constants/routes";
import { CATALOG } from "@/data/catalog";
import styles from "./ContactView.module.css";

const { store } = CATALOG;

type ContactForm = { name: string; email: string; phone: string; comment: string };
const EMPTY: ContactForm = { name: "", email: "", phone: "", comment: "" };

/** Contact page — message form + store info, mirroring the live /pages/contact. */
export function ContactView() {
  const [form, setForm] = useState<ContactForm>(EMPTY);
  const [sent, setSent] = useState(false);

  const update = (key: keyof ContactForm) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (form.email && form.comment) setSent(true);
  };

  const openWhatsApp = () => window.open(store.whatsappUrl, "_blank", "noopener,noreferrer");

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <Container className={styles.heroInner}>
          <nav className={styles.breadcrumb}>
            <Link href={ROUTES.home}>Home</Link>
            <span>/</span>
            <span className={styles.crumbAccent}>Contact Us</span>
          </nav>
          <h1 className={styles.title}>Contact Us</h1>
          <p className={styles.lede}>
            Questions about a fragrance, an order, or availability? Write to us — or chat with us
            directly on WhatsApp.
          </p>
        </Container>
      </section>

      <Container as="section" className={styles.body}>
        {sent ? (
          <div className={styles.sent}>
            <span className="eyebrow">Message Sent</span>
            <h2 className={styles.sentTitle}>Thank you — we&apos;ll get back to you shortly.</h2>
            <p className={styles.sentText}>
              For anything urgent, reach us on WhatsApp at {store.whatsapp}.
            </p>
            <div>
              <Button variant="outline" onClick={() => setSent(false)}>
                Send Another
              </Button>
            </div>
          </div>
        ) : (
          <form className={styles.form} onSubmit={onSubmit}>
            <div className={styles.formRow}>
              <Input label="Name" value={form.name} onChange={update("name")} placeholder="Your name" />
              <Input label="Phone" type="tel" value={form.phone} onChange={update("phone")} placeholder="+91" />
            </div>
            <Input
              label="Email"
              type="email"
              required
              value={form.email}
              onChange={update("email")}
              placeholder="you@example.com"
            />
            <Input
              label="Comment"
              multiline
              required
              value={form.comment}
              onChange={update("comment")}
              placeholder="How can we help?"
            />
            <div className={styles.formActions}>
              <Button type="submit" size="lg">
                Send Message
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                icon={<Icon name="chat" size={16} />}
                onClick={openWhatsApp}
              >
                Chat on WhatsApp
              </Button>
            </div>
          </form>
        )}

        <aside className={styles.info}>
          <span className="eyebrow">Visit Our Store</span>
          <InfoRow icon="truck" label="Address">
            {store.address}
          </InfoRow>
          <InfoRow icon="chat" label="Phone / WhatsApp">
            <a href={store.whatsappUrl} target="_blank" rel="noreferrer" className={styles.infoLink}>
              {store.whatsapp}
            </a>
          </InfoRow>
          <InfoRow icon="user" label="Email">
            <a href={`mailto:${store.email}`} className={styles.infoLink}>
              {store.email}
            </a>
          </InfoRow>
          <InfoRow icon="heart" label="Instagram">
            <a href={store.instagramUrl} target="_blank" rel="noreferrer" className={styles.infoLink}>
              {store.instagram}
            </a>
          </InfoRow>
          <p className={styles.infoNote}>
            100% genuine and authentic fragrances · COD available · Pan-India delivery
          </p>
        </aside>
      </Container>
    </main>
  );
}

function InfoRow({ icon, label, children }: { icon: IconName; label: string; children: ReactNode }) {
  return (
    <div className={styles.infoRow}>
      <span className={styles.infoIcon}>
        <Icon name={icon} size={18} />
      </span>
      <div className={styles.infoBody}>
        <span className={styles.infoLabel}>{label}</span>
        <span className={styles.infoValue}>{children}</span>
      </div>
    </div>
  );
}
