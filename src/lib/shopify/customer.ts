import "server-only";
import { shopifyClient } from "./client";

/**
 * Shopify customer accounts (classic, via Storefront API) — register, login,
 * logout and profile/orders. The customer access token is held in an httpOnly
 * cookie by the /api/auth routes; it never touches client-side JS.
 */

const CUSTOMER_CREATE = `#graphql
  mutation CustomerCreate($input: CustomerCreateInput!) {
    customerCreate(input: $input) {
      customer {
        id
        email
      }
      customerUserErrors {
        code
        field
        message
      }
    }
  }
`;

const ACCESS_TOKEN_CREATE = `#graphql
  mutation CustomerAccessTokenCreate($input: CustomerAccessTokenCreateInput!) {
    customerAccessTokenCreate(input: $input) {
      customerAccessToken {
        accessToken
        expiresAt
      }
      customerUserErrors {
        code
        message
      }
    }
  }
`;

const ACCESS_TOKEN_DELETE = `#graphql
  mutation CustomerAccessTokenDelete($token: String!) {
    customerAccessTokenDelete(customerAccessToken: $token) {
      deletedAccessToken
      userErrors {
        field
        message
      }
    }
  }
`;

const CUSTOMER_QUERY = `#graphql
  query Customer($token: String!) {
    customer(customerAccessToken: $token) {
      firstName
      lastName
      email
      phone
      numberOfOrders
      orders(first: 20, sortKey: PROCESSED_AT, reverse: true) {
        edges {
          node {
            name
            processedAt
            financialStatus
            fulfillmentStatus
            totalPrice {
              amount
              currencyCode
            }
          }
        }
      }
    }
  }
`;

export interface CustomerOrder {
  name: string;
  processedAt: string;
  financialStatus: string | null;
  fulfillmentStatus: string;
  total: number;
}

export interface Customer {
  firstName: string | null;
  lastName: string | null;
  email: string;
  phone: string | null;
  numberOfOrders: number;
  orders: CustomerOrder[];
}

export interface CustomerSession {
  accessToken: string;
  expiresAt: string;
}

/** Thrown for expected account errors (wrong password, email taken, ...) —
 *  the message is safe to show the user verbatim. */
export class CustomerError extends Error {}

interface RawCustomer {
  firstName: string | null;
  lastName: string | null;
  email: string;
  phone: string | null;
  numberOfOrders: string;
  orders: {
    edges: {
      node: {
        name: string;
        processedAt: string;
        financialStatus: string | null;
        fulfillmentStatus: string;
        totalPrice: { amount: string; currencyCode: string };
      };
    }[];
  };
}

export async function loginCustomer(email: string, password: string): Promise<CustomerSession> {
  const { data, errors } = await shopifyClient.request<{
    customerAccessTokenCreate: {
      customerAccessToken: CustomerSession | null;
      customerUserErrors: { code: string; message: string }[];
    };
  }>(ACCESS_TOKEN_CREATE, { variables: { input: { email, password } } });

  const payload = data?.customerAccessTokenCreate;
  if (!payload) throw new Error(`Login request failed: ${JSON.stringify(errors)}`);
  if (!payload.customerAccessToken) {
    throw new CustomerError(
      payload.customerUserErrors[0]?.code === "UNIDENTIFIED_CUSTOMER"
        ? "Incorrect email or password."
        : (payload.customerUserErrors[0]?.message ?? "Login failed."),
    );
  }
  return payload.customerAccessToken;
}

export async function registerCustomer(input: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}): Promise<CustomerSession> {
  const { data, errors } = await shopifyClient.request<{
    customerCreate: {
      customer: { id: string; email: string } | null;
      customerUserErrors: { code: string; message: string }[];
    };
  }>(CUSTOMER_CREATE, { variables: { input } });

  const payload = data?.customerCreate;
  if (!payload) throw new Error(`Register request failed: ${JSON.stringify(errors)}`);
  if (!payload.customer) {
    throw new CustomerError(payload.customerUserErrors[0]?.message ?? "Registration failed.");
  }
  // Log the new account straight in.
  return loginCustomer(input.email, input.password);
}

export async function logoutCustomer(accessToken: string): Promise<void> {
  await shopifyClient
    .request(ACCESS_TOKEN_DELETE, { variables: { token: accessToken } })
    .catch(() => {
      /* token already invalid — cookie clearing is what matters */
    });
}

/** Null when the token is expired/revoked. */
export async function getCustomer(accessToken: string): Promise<Customer | null> {
  const { data, errors } = await shopifyClient.request<{ customer: RawCustomer | null }>(
    CUSTOMER_QUERY,
    { variables: { token: accessToken } },
  );
  if (!data) throw new Error(`Customer query failed: ${JSON.stringify(errors)}`);
  if (!data.customer) return null;

  return {
    firstName: data.customer.firstName,
    lastName: data.customer.lastName,
    email: data.customer.email,
    phone: data.customer.phone,
    numberOfOrders: Number(data.customer.numberOfOrders),
    orders: data.customer.orders.edges.map(({ node }) => ({
      name: node.name,
      processedAt: node.processedAt,
      financialStatus: node.financialStatus,
      fulfillmentStatus: node.fulfillmentStatus,
      total: Number(node.totalPrice.amount),
    })),
  };
}
