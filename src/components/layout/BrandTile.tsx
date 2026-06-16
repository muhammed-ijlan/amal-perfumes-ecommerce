import Link from "next/link";
import { RemoteImage } from "@/components/media/RemoteImage";
import { ROUTES } from "@/constants/routes";
import type { Brand } from "@/types/catalog";
import styles from "./BrandTile.module.css";

export interface BrandTileProps {
  brand: Brand;
  className?: string;
}

/** Fragrance-house tile — partner logo on noir, gold hairline on hover. */
export function BrandTile({ brand, className }: BrandTileProps) {
  return (
    <Link
      href={ROUTES.collection(brand.handle)}
      className={[styles.tile, className].filter(Boolean).join(" ")}
    >
      <RemoteImage src={brand.logo} alt={brand.name} className={styles.logo} />
      <span className={styles.name}>{brand.name}</span>
    </Link>
  );
}
