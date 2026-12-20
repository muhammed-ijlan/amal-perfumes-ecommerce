/** Minimal Storefront API response shapes — only the fields this app queries. */

export interface ShopifyMoney {
  amount: string;
  currencyCode: string;
}

export interface ShopifyImage {
  url: string;
  altText: string | null;
}

export interface ShopifyCollectionRef {
  handle: string;
  title: string;
}

/** A queried `custom.*` metafield — `value` for text fields, `reference` for
 *  the file-reference (banner image) ones. `key` matches what was requested. */
export interface ShopifyMetafield {
  key: string;
  value: string;
  reference: { image: ShopifyImage } | null;
}

export interface ShopifyProductNode {
  id: string;
  handle: string;
  title: string;
  vendor: string;
  tags: string[];
  availableForSale: boolean;
  description?: string;
  variants: { edges: { node: { id: string; title: string; availableForSale: boolean; price: ShopifyMoney; compareAtPrice: ShopifyMoney | null; image: { url: string } | null } }[] };
  featuredImage: ShopifyImage | null;
  images: { edges: { node: ShopifyImage }[] };
  collections: { edges: { node: ShopifyCollectionRef }[] };
  priceRange: { minVariantPrice: ShopifyMoney };
  compareAtPriceRange?: { maxVariantPrice: ShopifyMoney };
  /** Requested `custom.*` metafields; entries with no value on this product are omitted. */
  metafields: (ShopifyMetafield | null)[];
}

export interface ShopifyProductsResponse {
  products: {
    pageInfo: { hasNextPage: boolean; endCursor: string | null };
    edges: { node: ShopifyProductNode }[];
  };
}

/** Storefront API's ProductSortKeys enum — only the values this app uses. */
export type ProductSortKey = "BEST_SELLING" | "CREATED_AT" | "PRICE" | "TITLE";

export interface ShopifyProductsBySortResponse {
  products: {
    edges: { node: ShopifyProductNode }[];
  };
}

export interface ShopifyCollectionNode {
  id: string;
  handle: string;
  title: string;
  image: ShopifyImage | null;
}

export interface ShopifyCollectionsResponse {
  collections: {
    edges: { node: ShopifyCollectionNode }[];
  };
}

export interface ShopifyPolicy {
  url: string;
}

export interface ShopifyShopInfoResponse {
  shop: {
    name: string;
    description: string | null;
    primaryDomain: { url: string };
    brand: { logo: { image: ShopifyImage | null } | null } | null;
    privacyPolicy: ShopifyPolicy | null;
    termsOfService: ShopifyPolicy | null;
    refundPolicy: ShopifyPolicy | null;
    shippingPolicy: ShopifyPolicy | null;
  };
}
