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

/** Paginated product listing. `collections` is queried per product so the
 *  fragrance house (brand) can be derived — this store files products under
 *  brand collections while `vendor` is just the shop's own name. */
export const PRODUCTS_QUERY = `#graphql
  query Products($first: Int!, $after: String) {
    products(first: $first, after: $after, sortKey: TITLE) {
      pageInfo {
        hasNextPage
        endCursor
      }
      edges {
        node {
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
