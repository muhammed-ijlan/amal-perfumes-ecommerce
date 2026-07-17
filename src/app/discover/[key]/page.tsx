import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ALL_DISCOVER_KEYS, getDiscoverItem, productsByMatch } from "@/lib/selectors";
import { getLiveCatalog } from "@/lib/shopify/live-catalog";
import { CollectionView } from "@/features/collection/CollectionView";

interface PageProps {
  params: Promise<{ key: string }>;
}

export function generateStaticParams() {
  return ALL_DISCOVER_KEYS.map((key) => ({ key }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { key } = await params;
  const item = getDiscoverItem(await getLiveCatalog(), key);
  if (!item) return {};
  return {
    title: item.label,
    description: item.sub ?? item.blurb ?? `Explore ${item.label} at Amal Perfumes.`,
  };
}

export default async function DiscoverPage({ params }: PageProps) {
  const { key } = await params;
  const catalog = await getLiveCatalog();
  const item = getDiscoverItem(catalog, key);
  if (!item) notFound();

  return (
    <CollectionView
      title={item.label}
      crumb="Discover"
      subPrefix={item.sub}
      products={productsByMatch(catalog, item.match)}
    />
  );
}
