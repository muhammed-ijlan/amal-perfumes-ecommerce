import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { ROUTES } from "@/constants/routes";

export default function NotFound() {
  return (
    <main>
      <Container className="flex min-h-[60vh] flex-col items-center justify-center gap-4 py-24 text-center">
        <span className="eyebrow">404</span>
        <h1 className="text-3xl">This page has drifted away</h1>
        <p className="max-w-[42ch] text-text-muted">
          The fragrance you were looking for isn&apos;t here. Let&apos;s get you back to the collection.
        </p>
        <Link
          href={ROUTES.home}
          className="mt-2 border-b border-gold-500 pb-[3px] font-sans text-xs font-medium tracking-caps uppercase text-text-accent"
        >
          Return Home
        </Link>
      </Container>
    </main>
  );
}
