import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProduct } from "@/lib/selectors";
import { getLiveCatalog } from "@/lib/shopify/live-catalog";
import { formatINR } from "@/lib/format";
import { ProductView } from "@/features/product/ProductView";

interface PageProps {
  params: Promise<{ handle: string }>;
}

/** Every live product handle pre-renders at build time. */
export async function generateStaticParams() {
  const { products } = await getLiveCatalog();
  return products.map((product) => ({ handle: product.handle }));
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
