"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { Customer } from "@/lib/shopify/customer";

/** Editable name only — email/phone are owned by Shopify's hosted account
 *  system (verified via OTP) and aren't editable through the write API. */
export function ProfileForm({ customer }: { customer: Customer }) {
  const router = useRouter();
  const [firstName, setFirstName] = useState(customer.firstName ?? "");
  const [lastName, setLastName] = useState(customer.lastName ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch("/api/account/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName }),
      });
      const payload = (await res.json()) as { ok?: boolean; error?: string };
      if (!payload.ok) {
        setError(payload.error ?? "Something went wrong. Please try again.");
      } else {
        setSaved(true);
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      className="flex max-w-[520px] flex-col gap-6 rounded-sm border border-line bg-surface-card p-8 shadow-card"
    >
      <div className="grid grid-cols-2 gap-6 max-mobile:grid-cols-1">
        <Input label="First Name" required value={firstName} onChange={setFirstName} />
        <Input label="Last Name" required value={lastName} onChange={setLastName} />
      </div>
      <Input label="Email" value={customer.email} className="pointer-events-none opacity-60" />
      {customer.phone ? (
        <Input label="Phone" value={customer.phone} className="pointer-events-none opacity-60" />
      ) : null}
      {error ? <p className="font-sans text-sm text-price-sale">{error}</p> : null}
      {saved && !error ? <p className="font-sans text-sm text-success">Profile updated.</p> : null}
      <Button type="submit" disabled={busy} className="self-start">
        {busy ? "Saving…" : "Save Changes"}
      </Button>
    </form>
  );
}
