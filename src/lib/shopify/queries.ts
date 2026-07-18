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
      variants(first: 1) {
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
