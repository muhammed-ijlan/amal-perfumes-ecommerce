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

export interface ShopifyProductNode {
  id: string;
  handle: string;
  title: string;
  vendor: string;
  tags: string[];
  availableForSale: boolean;
  description?: string;
  featuredImage: ShopifyImage | null;
  images: { edges: { node: ShopifyImage }[] };
  collections: { edges: { node: ShopifyCollectionRef }[] };
  priceRange: { minVariantPrice: ShopifyMoney };
  compareAtPriceRange?: { maxVariantPrice: ShopifyMoney };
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
