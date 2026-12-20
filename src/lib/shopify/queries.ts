import { publicPreview } from "./client";

/** Storefront API GraphQL documents. Kept as plain strings — no codegen, to
 *  match this project's existing "no build-step magic" convention. */

export const SHOP_INFO_QUERY = `#graphql
  query ShopInfo {
    shop {
      name
      description
      primaryDomain {
        url
      }
      brand {
        logo {
          image {
            url
          }
        }
      }
      privacyPolicy {
        url
      }
      termsOfService {
        url
      }
      refundPolicy {
        url
      }
      shippingPolicy {
        url
      }
    }
  }
`;

/** Custom product metafields (namespace "custom") this store already
 *  populates for most products — the merchant's own editorial content
 *  (fragrance notes, profile spec lines, tagline, wear guidance, and a
 *  per-product collection banner image), not app-side static data. */
const PRODUCT_METAFIELDS_QUERY_FIELD = `#graphql
  metafields(identifiers: [
    { namespace: "custom", key: "emotional_hook" }
    { namespace: "custom", key: "when_to_wear" }
    { namespace: "custom", key: "fragrance_notes" }
    { namespace: "custom", key: "fragrance_profile" }
    { namespace: "custom", key: "short_description" }
    { namespace: "custom", key: "dynamic_collection_banner_desktop" }
    { namespace: "custom", key: "dynamic_collection_banner_mobile" }
  ]) {
    key
    value
    reference {
      ... on MediaImage {
        image {
          url
        }
      }
    }
  }
`;

/** Shared field set — `collections` is queried per product so the fragrance
 *  house (brand) can be derived; this store files products under brand
 *  collections while `vendor` is just the shop's own name. */
const PRODUCT_FIELDS = `#graphql
  id
  handle
  title
  vendor
  tags
  availableForSale
  description
  variants(first: 20) {
    edges {
      node {
        id title availableForSale
        price { amount currencyCode }
        compareAtPrice { amount currencyCode }
        image { url }
      }
    }
  }
  featuredImage {
    url
    altText
  }
  images(first: 10) {
    edges {
      node {
        url
        altText
      }
    }
  }
  collections(first: 5) {
    edges {
      node {
        handle
        title
      }
    }
  }
  priceRange {
    minVariantPrice {
      amount
      currencyCode
    }
  }
  compareAtPriceRange {
    maxVariantPrice {
      amount
      currencyCode
    }
  }
  ${publicPreview ? "" : PRODUCT_METAFIELDS_QUERY_FIELD}
`;

/** Full paginated product listing (catalogue assembly). */
export const PRODUCTS_QUERY = `#graphql
  query Products($first: Int!, $after: String) {
    products(first: $first, after: $after, sortKey: TITLE) {
      pageInfo {
        hasNextPage
        endCursor
      }
      edges {
        node {
          ${PRODUCT_FIELDS}
        }
      }
    }
  }
`;

/** Top-N products by a live sort signal — homepage rails (best sellers, newest,
 *  highest-priced) without paginating the whole catalogue. `reverse` flips
 *  ascending sorts (PRICE, CREATED_AT) to descending. */
export const PRODUCTS_BY_SORT_QUERY = `#graphql
  query ProductsBySort($first: Int!, $sortKey: ProductSortKeys!, $reverse: Boolean!) {
    products(first: $first, sortKey: $sortKey, reverse: $reverse) {
      edges {
        node {
          ${PRODUCT_FIELDS}
        }
      }
    }
  }
`;

export const PRODUCT_BY_HANDLE_QUERY = `#graphql
  query ProductByHandle($handle: String!) {
    product(handle: $handle) {
      id
      handle
      title
      vendor
      tags
      descriptionHtml
      availableForSale
      featuredImage {
        url
        altText
      }
      images(first: 10) {
        edges {
          node {
            url
            altText
          }
        }
      }
      variants(first: 20) {
        edges {
          node {
            id
            availableForSale
            price {
              amount
              currencyCode
            }
            compareAtPrice {
              amount
              currencyCode
            }
          }
        }
      }
    }
  }
`;

export const COLLECTIONS_QUERY = `#graphql
  query Collections($first: Int!) {
    collections(first: $first) {
      edges {
        node {
          id
          handle
          title
          image {
            url
            altText
          }
        }
      }
    }
  }
`;
