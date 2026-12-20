import Link from "next/link";
import { RemoteImage } from "@/components/media/RemoteImage";
import { ROUTES } from "@/constants/routes";
import type { Brand } from "@/types/catalog";

export interface BrandTileProps {
  brand: Brand;
  className?: string;
}

/** Fragrance-house tile — original Shopify artwork on a light surface. */
export function BrandTile({ brand, className }: BrandTileProps) {
  return (
    <Link
      href={ROUTES.collection(brand.handle)}
      className={[
        "group flex h-36 w-full flex-col items-center justify-center gap-2 rounded-lg border border-[#e8dfd1] bg-white px-3 py-4 shadow-[0_2px_6px_rgba(80,55,20,0.025)] transition duration-300 hover:border-gold-500 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-500 motion-safe:hover:-translate-y-1 max-mobile:h-32",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <RemoteImage
        src={brand.logo}
        alt=""
        style={{ background: "transparent" }}
        className="size-20 object-contain transition-transform duration-300 motion-safe:group-hover:scale-105 max-mobile:size-16"
      />
      <span className="text-center font-sans text-[11px] font-medium uppercase leading-snug tracking-[0.13em] text-[#54412d] group-hover:text-[#835d22] max-mobile:text-[10px]">
        {brand.name}
      </span>
    </Link>
  );
}
