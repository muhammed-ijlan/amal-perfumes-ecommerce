import Link from "next/link";
import { RemoteImage } from "@/components/media/RemoteImage";
import { ROUTES } from "@/constants/routes";
import type { Brand } from "@/types/catalog";

export interface BrandTileProps {
  brand: Brand;
  className?: string;
}

/** Fragrance-house tile — partner logo on noir, gold hairline on hover. */
export function BrandTile({ brand, className }: BrandTileProps) {
  return (
    <Link
      href={ROUTES.collection(brand.handle)}
      className={[
        "group flex h-[110px] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-sm border border-line-on-dark bg-surface-inverse px-[18px] py-3 transition-colors duration-[280ms] ease-luxe hover:border-gold-500 hover:bg-surface-inverse-raised",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <RemoteImage
        src={brand.logo}
        alt={brand.name}
        className="max-h-[54px] max-w-[80%] object-contain opacity-85 [filter:invert(1)_hue-rotate(180deg)] [mix-blend-mode:screen] transition-opacity duration-[280ms] ease-luxe group-hover:opacity-100"
      />
      <span className="font-sans text-2xs tracking-caps uppercase text-text-on-dark-muted transition-colors duration-[280ms] ease-luxe group-hover:text-gold-300">
        {brand.name}
      </span>
    </Link>
  );
}
