import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ALL_PRODUCT_HANDLES, getProduct } from "@/lib/selectors";
import { getLiveCatalog } from "@/lib/shopify/live-catalog";
import { formatINR } from "@/lib/format";
import { ProductView } from "@/features/product/ProductView";

interface PageProps {
  params: Promise<{ handle: string }>;
}

/** Seed handles pre-render at build; products added in Shopify later render on demand. */
export function generateStaticParams() {
  return ALL_PRODUCT_HANDLES.map((handle) => ({ handle }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { handle } = await params;
  const product = getProduct(await getLiveCatalog(), handle);
  if (!product) return {};

  const description =
    product.profile ?? `${product.title} by ${product.brand} — ${formatINR(product.price)}.`;

  return {
    title: `${product.title} — ${product.brand}`,
    description,
    openGraph: {
      title: `${product.title} · ${product.brand}`,
      description,
      images: product.img ? [{ url: product.img }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { handle } = await params;
  const product = getProduct(await getLiveCatalog(), handle);
  if (!product) notFound();

  return <ProductView product={product} />;
}
