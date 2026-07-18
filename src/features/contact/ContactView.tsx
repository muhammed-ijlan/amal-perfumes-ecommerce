"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Container } from "@/components/layout/Container";
import { ROUTES } from "@/constants/routes";
import { SITE_CONTENT } from "@/data/site-content";

const { store } = SITE_CONTENT;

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
    <main className="bg-surface-page">
      <section className="bg-surface-inverse border-b border-line-on-dark">
        <Container className="flex flex-col gap-2.5 py-12">
          <nav className="flex gap-2 whitespace-nowrap font-sans text-2xs tracking-caps uppercase text-text-on-dark-muted">
            <Link href={ROUTES.home}>Home</Link>
            <span>/</span>
            <span className="text-gold-300">Contact Us</span>
          </nav>
          <h1 className="text-ivory-50 text-3xl">Contact Us</h1>
          <p className="font-sans text-base text-text-on-dark-muted max-w-[52ch]">
            Questions about a fragrance, an order, or availability? Write to us — or chat with us
            directly on WhatsApp.
          </p>
        </Container>
      </section>

      <Container
        as="section"
        className="grid grid-cols-[1.2fr_1fr] items-start gap-16 pt-16 pb-24 max-tablet:grid-cols-1 max-tablet:gap-8"
      >
        {sent ? (
          <div className="flex flex-col gap-3.5 py-12">
            <span className="eyebrow">Message Sent</span>
            <h2 className="text-2xl">Thank you — we&apos;ll get back to you shortly.</h2>
            <p className="max-w-[48ch] text-text-muted">
              For anything urgent, reach us on WhatsApp at {store.whatsapp}.
            </p>
            <div>
              <Button variant="outline" onClick={() => setSent(false)}>
                Send Another
              </Button>
            </div>
          </div>
        ) : (
          <form className="flex flex-col gap-[26px]" onSubmit={onSubmit}>
            <div className="grid grid-cols-2 gap-6 max-mobile:grid-cols-1">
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
            <div className="flex flex-wrap gap-3.5">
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

        <aside className="flex flex-col gap-6 rounded-sm border border-line bg-surface-card p-8 shadow-card">
          <span className="eyebrow">Visit Our Store</span>
          <InfoRow icon="truck" label="Address">
            {store.address}
          </InfoRow>
          <InfoRow icon="chat" label="Phone / WhatsApp">
            <a href={store.whatsappUrl} target="_blank" rel="noreferrer" className="border-b border-gold-500">
              {store.whatsapp}
            </a>
          </InfoRow>
          <InfoRow icon="user" label="Email">
            <a href={`mailto:${store.email}`} className="border-b border-gold-500">
              {store.email}
            </a>
          </InfoRow>
          <InfoRow icon="heart" label="Instagram">
            <a href={store.instagramUrl} target="_blank" rel="noreferrer" className="border-b border-gold-500">
              {store.instagram}
            </a>
          </InfoRow>
          <p className="border-t border-line pt-[18px] font-sans text-sm text-text-muted">
            100% genuine and authentic fragrances · COD available · Pan-India delivery
          </p>
        </aside>
      </Container>
    </main>
  );
}

function InfoRow({ icon, label, children }: { icon: IconName; label: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-4">
      <span className="pt-[3px] text-gold-600">
        <Icon name={icon} size={18} />
      </span>
      <div className="flex flex-col gap-[3px]">
        <span className="font-sans text-2xs font-medium tracking-caps uppercase text-text-faint">{label}</span>
        <span className="font-sans text-base text-text-body leading-normal">{children}</span>
      </div>
    </div>
  );
}
