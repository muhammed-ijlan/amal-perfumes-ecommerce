import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBrandByHandle, productsByBrand } from "@/lib/selectors";
import { FEATURED, collectionItems, getFeatured, getLiveCatalog } from "@/lib/shopify/live-catalog";
import { CollectionView } from "@/features/collection/CollectionView";

interface PageProps {
  params: Promise<{ handle: string }>;
}

/** Every live brand collection handle pre-renders at build time. */
export async function generateStaticParams() {
  const { brands } = await getLiveCatalog();
  return brands.map((brand) => ({ handle: brand.handle }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { handle } = await params;
  if (FEATURED.has(handle)) return { title: (await getFeatured(handle))?.title };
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
  if (FEATURED.has(handle)) {
    const collection = await collectionItems(handle, catalog);
    if (!collection) notFound();
    return <CollectionView crumb="Collections" {...collection} />;
  }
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
