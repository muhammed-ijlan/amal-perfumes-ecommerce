"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Icon } from "@/components/ui/Icon";
import { INDIAN_STATES } from "@/constants/indian-states";
import type { Address, AddressInput } from "@/lib/shopify/customer";

const EMPTY_ADDRESS: AddressInput = {
  firstName: "",
  lastName: "",
  company: "",
  address1: "",
  address2: "",
  city: "",
  province: "",
  zip: "",
  country: "India",
  phone: "",
};

function addressToInput(address: Address): AddressInput {
  return {
    firstName: address.firstName,
    lastName: address.lastName,
    company: address.company,
    address1: address.address1,
    address2: address.address2,
    city: address.city,
    province: address.province,
    zip: address.zip,
    country: address.country,
    phone: address.phone,
  };
}

async function callAddressApi(body: Record<string, unknown>): Promise<{ error?: string }> {
  try {
    const res = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return (await res.json()) as { error?: string };
  } catch {
    return { error: "Network error. Please try again." };
  }
}

function StateSelect({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label className="group block w-full">
      <span className="mb-0.5 block font-sans text-2xs font-medium tracking-caps uppercase text-text-muted transition-colors duration-[160ms] ease-luxe group-focus-within:text-text-accent">
        State *
      </span>
      <select
        required
        className="w-full cursor-pointer rounded-none border-0 border-b border-b-line-strong bg-transparent px-0 py-2.5 font-sans text-base text-text-body outline-none transition-colors duration-[160ms] ease-luxe focus:border-b-gold-500"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="" disabled>
          Select a state
        </option>
        {INDIAN_STATES.map((state) => (
          <option key={state.code} value={state.name}>
            {state.name}
          </option>
        ))}
      </select>
    </label>
  );
}

function AddressForm({
  initial,
  busy,
  onCancel,
  onSubmit,
}: {
  initial: AddressInput;
  busy: boolean;
  onCancel: () => void;
  onSubmit: (address: AddressInput) => void;
}) {
  const [address, setAddress] = useState<AddressInput>(initial);
  const set = <K extends keyof AddressInput>(key: K) => (value: string) =>
    setAddress((prev) => ({ ...prev, [key]: value }));

  return (
    <form
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit(address);
      }}
      className="flex flex-col gap-5 rounded-sm border border-line bg-surface-card p-8 shadow-card"
    >
      <div className="grid grid-cols-2 gap-5 max-mobile:grid-cols-1">
        <Input label="First Name" required value={address.firstName ?? ""} onChange={set("firstName")} />
        <Input label="Last Name" required value={address.lastName ?? ""} onChange={set("lastName")} />
      </div>
      <Input label="Company (optional)" value={address.company ?? ""} onChange={set("company")} />
      <Input label="Address Line 1" required value={address.address1 ?? ""} onChange={set("address1")} />
      <Input label="Address Line 2 (optional)" value={address.address2 ?? ""} onChange={set("address2")} />
      <div className="grid grid-cols-2 gap-5 max-mobile:grid-cols-1">
        <Input label="City" required value={address.city ?? ""} onChange={set("city")} />
        <StateSelect value={address.province ?? ""} onChange={set("province")} />
      </div>
      <div className="grid grid-cols-2 gap-5 max-mobile:grid-cols-1">
        <Input label="PIN Code" required value={address.zip ?? ""} onChange={set("zip")} />
        <Input label="Country" value="India" className="pointer-events-none opacity-60" />
      </div>
      <Input label="Phone" type="tel" value={address.phone ?? ""} onChange={set("phone")} placeholder="+91 9XXXXXXXXX" />
      <div className="flex gap-3">
        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save Address"}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function AddressCard({
  address,
  isDefault,
  onEdit,
  onDelete,
  onSetDefault,
  busy,
}: {
  address: Address;
  isDefault: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onSetDefault: () => void;
  busy: boolean;
}) {
  const lines = [
    [address.firstName, address.lastName].filter(Boolean).join(" "),
    address.company,
    address.address1,
    address.address2,
    [address.city, address.province, address.zip].filter(Boolean).join(", "),
    address.country,
  ].filter(Boolean);

  return (
    <article className="flex flex-col gap-3 rounded-sm border border-line bg-surface-card p-6 shadow-card">
      {isDefault ? (
        <span className="self-start rounded-pill bg-badge-sale-bg px-2.5 py-1 font-sans text-2xs font-medium tracking-caps uppercase text-badge-sale-fg">
          Default
        </span>
      ) : null}
      <div className="flex flex-col gap-0.5 font-sans text-sm text-text-body">
        {lines.map((line, i) => (
          <span key={i}>{line}</span>
        ))}
        {address.phone ? <span className="mt-1 text-text-muted">{address.phone}</span> : null}
      </div>
      <div className="mt-1 flex flex-wrap gap-x-5 gap-y-2 font-sans text-xs font-medium tracking-caps uppercase text-text-accent">
        <button type="button" className="cursor-pointer border-0 bg-transparent p-0" onClick={onEdit} disabled={busy}>
          Edit
        </button>
        {!isDefault ? (
          <button
            type="button"
            className="cursor-pointer border-0 bg-transparent p-0 text-text-muted"
            onClick={onSetDefault}
            disabled={busy}
          >
            Set as Default
          </button>
        ) : null}
        <button
          type="button"
          className="cursor-pointer border-0 bg-transparent p-0 text-price-sale"
          onClick={onDelete}
          disabled={busy}
        >
          Delete
        </button>
      </div>
    </article>
  );
}

export function AddressBook({
  addresses,
  defaultAddressId,
}: {
  addresses: Address[];
  defaultAddressId: string | null;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"list" | "new" | string>("list");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = () => {
    setMode("list");
    setBusy(false);
    router.refresh();
  };

  const handleCreate = async (address: AddressInput) => {
    setBusy(true);
    setError(null);
    const { error: apiError } = await callAddressApi({ action: "create", address });
    if (apiError) {
      setError(apiError);
      setBusy(false);
    } else {
      refresh();
    }
  };

  const handleUpdate = async (id: string, address: AddressInput) => {
    setBusy(true);
    setError(null);
    const { error: apiError } = await callAddressApi({ action: "update", id, address });
    if (apiError) {
      setError(apiError);
      setBusy(false);
    } else {
      refresh();
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    setError(null);
    const { error: apiError } = await callAddressApi({ action: "delete", id });
    if (apiError) {
      setError(apiError);
      setBusy(false);
    } else {
      refresh();
    }
  };

  const handleSetDefault = async (id: string) => {
    setBusy(true);
    setError(null);
    const { error: apiError } = await callAddressApi({ action: "setDefault", id });
    if (apiError) {
      setError(apiError);
      setBusy(false);
    } else {
      refresh();
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {error ? <p className="font-sans text-sm text-price-sale">{error}</p> : null}

      {mode === "new" ? (
        <AddressForm
          initial={EMPTY_ADDRESS}
          busy={busy}
          onCancel={() => setMode("list")}
          onSubmit={handleCreate}
        />
      ) : null}

      {addresses.length === 0 && mode !== "new" ? (
        <div className="flex flex-col items-start gap-4 rounded-sm border border-line bg-surface-card p-8 shadow-card">
          <p className="font-sans text-base text-text-muted">No saved addresses yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-6 max-mobile:grid-cols-1">
          {addresses.map((address) =>
            mode === address.id ? (
              <AddressForm
                key={address.id}
                initial={addressToInput(address)}
                busy={busy}
                onCancel={() => setMode("list")}
                onSubmit={(input) => handleUpdate(address.id, input)}
              />
            ) : (
              <AddressCard
                key={address.id}
                address={address}
                isDefault={address.id === defaultAddressId}
                busy={busy}
                onEdit={() => setMode(address.id)}
                onDelete={() => handleDelete(address.id)}
                onSetDefault={() => handleSetDefault(address.id)}
              />
            ),
          )}
        </div>
      )}

      {mode === "list" ? (
        <Button
          variant="outline"
          className="inline-flex items-center gap-2 self-start"
          onClick={() => setMode("new")}
        >
          <Icon name="plus" size={14} />
          Add New Address
        </Button>
      ) : null}
    </div>
  );
}
