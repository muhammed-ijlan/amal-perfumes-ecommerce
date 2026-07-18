import "server-only";
import { shopifyClient } from "./client";

/**
 * Shopify customer accounts (classic, via Storefront API) — register, login,
 * logout, profile, orders and saved addresses. The customer access token is
 * held in an httpOnly cookie by the /api/auth routes; it never touches
 * client-side JS.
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

const ADDRESS_FIELDS = `#graphql
  id
  firstName
  lastName
  company
  address1
  address2
  city
  province
  zip
  country
  phone
`;

const CUSTOMER_QUERY = `#graphql
  query Customer($token: String!) {
    customer(customerAccessToken: $token) {
      firstName
      lastName
      email
      phone
      numberOfOrders
      defaultAddress {
        id
      }
      addresses(first: 20) {
        edges {
          node {
            ${ADDRESS_FIELDS}
          }
        }
      }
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

const CUSTOMER_UPDATE = `#graphql
  mutation CustomerUpdate($token: String!, $customer: CustomerUpdateInput!) {
    customerUpdate(customerAccessToken: $token, customer: $customer) {
      customer {
        firstName
        lastName
        phone
      }
      customerAccessToken {
        accessToken
        expiresAt
      }
      customerUserErrors {
        code
        field
        message
      }
    }
  }
`;

const ADDRESS_CREATE = `#graphql
  mutation CustomerAddressCreate($token: String!, $address: MailingAddressInput!) {
    customerAddressCreate(customerAccessToken: $token, address: $address) {
      customerAddress {
        ${ADDRESS_FIELDS}
      }
      customerUserErrors {
        code
        field
        message
      }
    }
  }
`;

const ADDRESS_UPDATE = `#graphql
  mutation CustomerAddressUpdate($token: String!, $id: ID!, $address: MailingAddressInput!) {
    customerAddressUpdate(customerAccessToken: $token, id: $id, address: $address) {
      customerAddress {
        ${ADDRESS_FIELDS}
      }
      customerUserErrors {
        code
        field
        message
      }
    }
  }
`;

const ADDRESS_DELETE = `#graphql
  mutation CustomerAddressDelete($token: String!, $id: ID!) {
    customerAddressDelete(customerAccessToken: $token, id: $id) {
      deletedCustomerAddressId
      customerUserErrors {
        code
        field
        message
      }
    }
  }
`;

const DEFAULT_ADDRESS_UPDATE = `#graphql
  mutation CustomerDefaultAddressUpdate($token: String!, $id: ID!) {
    customerDefaultAddressUpdate(customerAccessToken: $token, addressId: $id) {
      customer {
        defaultAddress {
          id
        }
      }
      customerUserErrors {
        code
        field
        message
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

export interface Address {
  id: string;
  firstName: string | null;
  lastName: string | null;
  company: string | null;
  address1: string | null;
  address2: string | null;
  city: string | null;
  province: string | null;
  zip: string | null;
  country: string | null;
  phone: string | null;
}

export type AddressInput = Omit<Address, "id">;

export interface Customer {
  firstName: string | null;
  lastName: string | null;
  email: string;
  phone: string | null;
  numberOfOrders: number;
  orders: CustomerOrder[];
  addresses: Address[];
  defaultAddressId: string | null;
}

export interface CustomerSession {
  accessToken: string;
  expiresAt: string;
}

/** Thrown for expected account errors (wrong password, email taken, ...) —
 *  the message is safe to show the user verbatim. */
export class CustomerError extends Error {}

interface RawAddress {
  id: string;
  firstName: string | null;
  lastName: string | null;
  company: string | null;
  address1: string | null;
  address2: string | null;
  city: string | null;
  province: string | null;
  zip: string | null;
  country: string | null;
  phone: string | null;
}

interface RawCustomer {
  firstName: string | null;
  lastName: string | null;
  email: string;
  phone: string | null;
  numberOfOrders: string;
  defaultAddress: { id: string } | null;
  addresses: { edges: { node: RawAddress }[] };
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

function toAddress(raw: RawAddress): Address {
  return { ...raw };
}

interface UserErrorPayload {
  customerUserErrors: { code: string; field: string[] | null; message: string }[];
}

function assertNoErrors<T extends UserErrorPayload>(payload: T | undefined, action: string): T {
  if (!payload) throw new Error(`${action} failed: no response`);
  if (payload.customerUserErrors.length) {
    throw new CustomerError(payload.customerUserErrors[0]!.message);
  }
  return payload;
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
    defaultAddressId: data.customer.defaultAddress?.id ?? null,
    addresses: data.customer.addresses.edges.map((e) => toAddress(e.node)),
    orders: data.customer.orders.edges.map(({ node }) => ({
      name: node.name,
      processedAt: node.processedAt,
      financialStatus: node.financialStatus,
      fulfillmentStatus: node.fulfillmentStatus,
      total: Number(node.totalPrice.amount),
    })),
  };
}

/** Updates name/phone. Returns a fresh session if Shopify rotates the token
 *  (it doesn't for these fields today, but the API allows for it). */
export async function updateProfile(
  accessToken: string,
  input: { firstName: string; lastName: string; phone?: string },
): Promise<CustomerSession | null> {
  const { data } = await shopifyClient.request<{
    customerUpdate: {
      customer: unknown;
      customerAccessToken: CustomerSession | null;
      customerUserErrors: UserErrorPayload["customerUserErrors"];
    };
  }>(CUSTOMER_UPDATE, { variables: { token: accessToken, customer: input } });

  const payload = assertNoErrors(data?.customerUpdate, "Profile update");
  return payload.customerAccessToken;
}

export async function createAddress(accessToken: string, address: AddressInput): Promise<Address> {
  const { data } = await shopifyClient.request<{
    customerAddressCreate: { customerAddress: RawAddress | null } & UserErrorPayload;
  }>(ADDRESS_CREATE, { variables: { token: accessToken, address } });

  const payload = assertNoErrors(data?.customerAddressCreate, "Add address");
  if (!payload.customerAddress) throw new Error("Add address failed: no address returned");
  return toAddress(payload.customerAddress);
}

export async function updateAddress(
  accessToken: string,
  id: string,
  address: AddressInput,
): Promise<Address> {
  const { data } = await shopifyClient.request<{
    customerAddressUpdate: { customerAddress: RawAddress | null } & UserErrorPayload;
  }>(ADDRESS_UPDATE, { variables: { token: accessToken, id, address } });

  const payload = assertNoErrors(data?.customerAddressUpdate, "Update address");
  if (!payload.customerAddress) throw new Error("Update address failed: no address returned");
  return toAddress(payload.customerAddress);
}

export async function deleteAddress(accessToken: string, id: string): Promise<void> {
  const { data } = await shopifyClient.request<{
    customerAddressDelete: { deletedCustomerAddressId: string | null } & UserErrorPayload;
  }>(ADDRESS_DELETE, { variables: { token: accessToken, id } });

  assertNoErrors(data?.customerAddressDelete, "Delete address");
}

export async function setDefaultAddress(accessToken: string, id: string): Promise<void> {
  const { data } = await shopifyClient.request<{
    customerDefaultAddressUpdate: { customer: unknown } & UserErrorPayload;
  }>(DEFAULT_ADDRESS_UPDATE, { variables: { token: accessToken, id } });

  assertNoErrors(data?.customerDefaultAddressUpdate, "Set default address");
}
