"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Container } from "@/components/layout/Container";
import { ROUTES } from "@/constants/routes";

/** Login / register forms — Shopify customer accounts via /api/auth. */

interface AuthHeroProps {
  crumb: string;
  title: string;
  sub: string;
}

function AuthHero({ crumb, title, sub }: AuthHeroProps) {
  return (
    <section className="bg-surface-inverse border-b border-line-on-dark">
      <Container className="flex flex-col gap-2.5 py-12">
        <nav className="flex gap-2 whitespace-nowrap font-sans text-2xs tracking-caps uppercase text-text-on-dark-muted">
          <Link href={ROUTES.home}>Home</Link>
          <span>/</span>
          <span className="text-gold-300">{crumb}</span>
        </nav>
        <h1 className="text-ivory-50 text-3xl">{title}</h1>
        <p className="font-sans text-base text-text-on-dark-muted max-w-[52ch]">{sub}</p>
      </Container>
    </section>
  );
}

async function submitAuth(path: string, body: Record<string, string>): Promise<string | null> {
  try {
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const payload = (await res.json()) as { ok?: boolean; error?: string };
    return payload.ok ? null : (payload.error ?? "Something went wrong. Please try again.");
  } catch {
    return "Network error. Please try again.";
  }
}

export function LoginView() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const failure = await submitAuth("/api/auth/login", { email, password });
    if (failure) {
      setError(failure);
      setBusy(false);
    } else {
      router.push(ROUTES.account);
      router.refresh();
    }
  };

  return (
    <main className="bg-surface-page">
      <AuthHero
        crumb="Sign In"
        title="Sign In"
        sub="Access your orders and check out faster with your Amal Perfumes account."
      />
      <Container as="section" className="pt-16 pb-24">
        <form className="mx-auto flex w-full max-w-[420px] flex-col gap-[26px]" onSubmit={onSubmit}>
          <Input
            label="Email"
            type="email"
            required
            value={email}
            onChange={setEmail}
            placeholder="you@example.com"
          />
          <Input
            label="Password"
            type="password"
            required
            value={password}
            onChange={setPassword}
            placeholder="Your password"
          />
          {error ? <p className="font-sans text-sm text-price-sale">{error}</p> : null}
          <Button type="submit" size="lg" fullWidth disabled={busy}>
            {busy ? "Signing In…" : "Sign In"}
          </Button>
          <p className="text-center font-sans text-sm text-text-muted">
            New to Amal Perfumes?{" "}
            <Link href={ROUTES.register} className="border-b border-gold-500 text-text-accent">
              Create an account
            </Link>
          </p>
        </form>
      </Container>
    </main>
  );
}

export function RegisterView() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const failure = await submitAuth("/api/auth/register", { firstName, lastName, email, password });
    if (failure) {
      setError(failure);
      setBusy(false);
    } else {
      router.push(ROUTES.account);
      router.refresh();
    }
  };

  return (
    <main className="bg-surface-page">
      <AuthHero
        crumb="Create Account"
        title="Create Account"
        sub="Track orders and enjoy a faster checkout — your account lives securely with our Shopify store."
      />
      <Container as="section" className="pt-16 pb-24">
        <form className="mx-auto flex w-full max-w-[420px] flex-col gap-[26px]" onSubmit={onSubmit}>
          <div className="grid grid-cols-2 gap-6 max-mobile:grid-cols-1">
            <Input label="First Name" required value={firstName} onChange={setFirstName} placeholder="First name" />
            <Input label="Last Name" required value={lastName} onChange={setLastName} placeholder="Last name" />
          </div>
          <Input
            label="Email"
            type="email"
            required
            value={email}
            onChange={setEmail}
            placeholder="you@example.com"
          />
          <Input
            label="Password"
            type="password"
            required
            value={password}
            onChange={setPassword}
            placeholder="Minimum 5 characters"
          />
          {error ? <p className="font-sans text-sm text-price-sale">{error}</p> : null}
          <Button type="submit" size="lg" fullWidth disabled={busy}>
            {busy ? "Creating Account…" : "Create Account"}
          </Button>
          <p className="text-center font-sans text-sm text-text-muted">
            Already have an account?{" "}
            <Link href={ROUTES.login} className="border-b border-gold-500 text-text-accent">
              Sign in
            </Link>
          </p>
        </form>
      </Container>
    </main>
  );
}
