import "server-only";
import { shopifyClient } from "./client";

/**
 * Shopify Cart API (server-only). The cart itself lives at Shopify — the
 * browser only holds its id — so the drawer's "Checkout" hands off to the
 * store's real hosted checkout (Cashfree / COD untouched).
 */

const CART_FRAGMENT = `#graphql
  fragment CartFields on Cart {
    id
    checkoutUrl
    totalQuantity
    discountCodes { code applicable }
    cost {
      subtotalAmount {
        amount
        currencyCode
      }
    }
    lines(first: 100) {
      edges {
        node {
          id
          quantity
          cost {
            totalAmount {
              amount
            }
          }
          merchandise {
            ... on ProductVariant {
              id
              product {
                handle
              }
            }
          }
        }
      }
    }
  }
`;

const CART_CREATE = `#graphql
  ${CART_FRAGMENT}
  mutation CartCreate($lines: [CartLineInput!]!) {
    cartCreate(input: { lines: $lines }) {
      cart {
        ...CartFields
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const CART_LINES_ADD = `#graphql
  ${CART_FRAGMENT}
  mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart {
        ...CartFields
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const CART_LINES_UPDATE = `#graphql
  ${CART_FRAGMENT}
  mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) {
      cart {
        ...CartFields
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const CART_LINES_REMOVE = `#graphql
  ${CART_FRAGMENT}
  mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
      cart {
        ...CartFields
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const CART_QUERY = `#graphql
  ${CART_FRAGMENT}
  query Cart($id: ID!) {
    cart(id: $id) {
      ...CartFields
    }
  }
`;

interface RawCart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  discountCodes: { code: string; applicable: boolean }[];
  cost: { subtotalAmount: { amount: string; currencyCode: string } };
  lines: {
    edges: {
      node: {
        id: string;
        quantity: number;
        cost: { totalAmount: { amount: string } };
        merchandise: { id: string; product: { handle: string } };
      };
    }[];
  };
}

/** Serializable cart shape shared with the client (see CartProvider). */
export interface CartLineSnapshot {
  lineId: string;
  variantId: string;
  handle: string;
  qty: number;
  /** This line's total from Shopify (already qty-multiplied). */
  lineTotal: number;
}

export interface CartSnapshot {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  discountCodes: { code: string; applicable: boolean }[];
  subtotal: number;
  lines: CartLineSnapshot[];
}

function normalize(cart: RawCart | null): CartSnapshot | null {
  if (!cart) return null;
  return {
    id: cart.id,
    checkoutUrl: cart.checkoutUrl,
    totalQuantity: cart.totalQuantity,
    discountCodes: cart.discountCodes,
    subtotal: Number(cart.cost.subtotalAmount.amount),
    lines: cart.lines.edges.map(({ node }) => ({
      lineId: node.id,
      variantId: node.merchandise.id,
      handle: node.merchandise.product.handle,
      qty: node.quantity,
      lineTotal: Number(node.cost.totalAmount.amount),
    })),
  };
}

interface MutationPayload {
  cart: RawCart | null;
  userErrors: { field: string[] | null; message: string }[];
}

async function runCartMutation(
  document: string,
  rootField: string,
  variables: Record<string, unknown>,
): Promise<CartSnapshot> {
  const { data, errors } = await shopifyClient.request<Record<string, MutationPayload>>(document, {
    variables,
  });
  const payload = data?.[rootField];
  if (!payload) throw new Error(`Cart mutation failed: ${JSON.stringify(errors)}`);
  if (payload.userErrors.length) {
    throw new Error(payload.userErrors.map((e) => e.message).join("; "));
  }
  const cart = normalize(payload.cart);
  if (!cart) throw new Error("Cart mutation returned no cart");
  return cart;
}

export function updateDiscounts(cartId: string, codes: string[]) {
  const query = `${CART_FRAGMENT}
    mutation Discounts($cartId: ID!, $codes: [String!]!) {
      cartDiscountCodesUpdate(cartId: $cartId, discountCodes: $codes) {
        cart { ...CartFields }
        userErrors { field message }
      }
    }`;
  return runCartMutation(query, "cartDiscountCodesUpdate", { cartId, codes });
}

export function createCart(variantId: string, qty: number): Promise<CartSnapshot> {
  return runCartMutation(CART_CREATE, "cartCreate", {
    lines: [{ merchandiseId: variantId, quantity: qty }],
  });
}

export function addCartLine(cartId: string, variantId: string, qty: number): Promise<CartSnapshot> {
  return runCartMutation(CART_LINES_ADD, "cartLinesAdd", {
    cartId,
    lines: [{ merchandiseId: variantId, quantity: qty }],
  });
}

export function updateCartLine(cartId: string, lineId: string, qty: number): Promise<CartSnapshot> {
  return runCartMutation(CART_LINES_UPDATE, "cartLinesUpdate", {
    cartId,
    lines: [{ id: lineId, quantity: qty }],
  });
}

export function removeCartLine(cartId: string, lineId: string): Promise<CartSnapshot> {
  return runCartMutation(CART_LINES_REMOVE, "cartLinesRemove", { cartId, lineIds: [lineId] });
}

/** Null when the cart id is expired/completed — caller should discard the id. */
export async function getCart(cartId: string): Promise<CartSnapshot | null> {
  const { data, errors } = await shopifyClient.request<{ cart: RawCart | null }>(CART_QUERY, {
    variables: { id: cartId },
  });
  if (!data) throw new Error(`Cart query failed: ${JSON.stringify(errors)}`);
  return normalize(data.cart);
}
