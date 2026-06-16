import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { ROUTES } from "@/constants/routes";
import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <main>
      <Container className={styles.wrap}>
        <span className="eyebrow">404</span>
        <h1 className={styles.title}>This page has drifted away</h1>
        <p className={styles.text}>
          The fragrance you were looking for isn&apos;t here. Let&apos;s get you back to the collection.
        </p>
        <Link href={ROUTES.home} className={styles.link}>
          Return Home
        </Link>
      </Container>
    </main>
  );
}
