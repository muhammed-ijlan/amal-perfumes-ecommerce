import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ALL_BRAND_HANDLES, getBrandByHandle, productsByBrand } from "@/lib/selectors";
import { getLiveCatalog } from "@/lib/shopify/live-catalog";
import { CollectionView } from "@/features/collection/CollectionView";

interface PageProps {
  params: Promise<{ handle: string }>;
}

/** Seed handles pre-render at build; brand collections added later render on demand. */
export function generateStaticParams() {
  return ALL_BRAND_HANDLES.map((handle) => ({ handle }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { handle } = await params;
  const brand = getBrandByHandle(await getLiveCatalog(), handle);
  if (!brand) return {};
  return {
    title: brand.name,
    description: `Shop ${brand.name} — 100% genuine fragrances at Amal Perfumes.`,
  };
}

export default async function CollectionPage({ params }: PageProps) {
  const { handle } = await params;
  const catalog = await getLiveCatalog();
  const brand = getBrandByHandle(catalog, handle);
  if (!brand) notFound();

  return (
    <CollectionView
      title={brand.name}
      crumb="Brands"
      logo={brand.logo}
      products={productsByBrand(catalog, brand.name)}
    />
  );
}
