import "server-only";
import { CUSTOMER_ACCOUNT_CLIENT_ID, getCustomerAccountGraphqlEndpoint, getOidcConfig } from "./oidc";
import {
  clearTokenCookies,
  getAccessToken,
  getRefreshToken,
  isAccessTokenStale,
  setTokenCookies,
} from "./session";
import { INDIAN_STATES } from "@/constants/indian-states";

/**
 * Shopify's new Customer Accounts (Customer Account API) — sign-in itself
 * happens on Shopify's hosted pages via /api/auth/*; this module only reads
 * and writes customer data (profile, addresses, orders) once a session
 * exists. Auth is a bearer access token, refreshed transparently here.
 */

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
  phoneNumber
`;

const CUSTOMER_QUERY = `#graphql
  query Customer {
    customer {
      firstName
      lastName
      emailAddress { emailAddress }
      phoneNumber { phoneNumber }
      defaultAddress { id }
      addresses(first: 20) {
        edges { node { ${ADDRESS_FIELDS} } }
      }
      orders(first: 20, sortKey: CREATED_AT, reverse: true) {
        edges {
          node {
            name
            createdAt
            financialStatus
            fulfillmentStatus
            totalPrice { amount currencyCode }
          }
        }
      }
    }
  }
`;

const CUSTOMER_UPDATE = `#graphql
  mutation CustomerUpdate($input: CustomerUpdateInput!) {
    customerUpdate(input: $input) {
      customer { firstName lastName }
      userErrors { field message }
    }
  }
`;

const ADDRESS_CREATE = `#graphql
  mutation CustomerAddressCreate($address: CustomerAddressInput!, $defaultAddress: Boolean) {
    customerAddressCreate(address: $address, defaultAddress: $defaultAddress) {
      customerAddress { ${ADDRESS_FIELDS} }
      userErrors { field message }
    }
  }
`;

const ADDRESS_UPDATE = `#graphql
  mutation CustomerAddressUpdate($addressId: ID!, $address: CustomerAddressInput, $defaultAddress: Boolean) {
    customerAddressUpdate(addressId: $addressId, address: $address, defaultAddress: $defaultAddress) {
      customerAddress { ${ADDRESS_FIELDS} }
      userErrors { field message }
    }
  }
`;

const ADDRESS_DELETE = `#graphql
  mutation CustomerAddressDelete($addressId: ID!) {
    customerAddressDelete(addressId: $addressId) {
      deletedAddressId
      userErrors { field message }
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

/** Thrown for expected, user-facing failures (validation, not signed in). */
export class CustomerError extends Error { }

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
  phoneNumber: string | null;
}

interface RawCustomer {
  firstName: string | null;
  lastName: string | null;
  emailAddress: { emailAddress: string } | null;
  phoneNumber: { phoneNumber: string } | null;
  defaultAddress: { id: string } | null;
  addresses: { edges: { node: RawAddress }[] };
  orders: {
    edges: {
      node: {
        name: string;
        createdAt: string;
        financialStatus: string | null;
        fulfillmentStatus: string;
        totalPrice: { amount: string; currencyCode: string };
      };
    }[];
  };
}

interface UserError {
  field: string[] | null;
  message: string;
}

function toAddress(raw: RawAddress): Address {
  return {
    id: raw.id,
    firstName: raw.firstName,
    lastName: raw.lastName,
    company: raw.company,
    address1: raw.address1,
    address2: raw.address2,
    city: raw.city,
    province: raw.province,
    zip: raw.zip,
    country: raw.country,
    phone: raw.phoneNumber,
  };
}

/** Every address we accept is India-only (matches the storefront's Pan-India
 *  delivery model) — territoryCode/zoneCode are the ISO codes the write API
 *  requires, derived from the state name shown in the UI. */
function toAddressInput(input: AddressInput): Record<string, unknown> {
  const state = INDIAN_STATES.find((s) => s.name === input.province);
  if (!state) throw new CustomerError("Please choose a valid state.");
  return {
    firstName: input.firstName,
    lastName: input.lastName,
    company: input.company || null,
    address1: input.address1,
    address2: input.address2 || null,
    city: input.city,
    zoneCode: state.code,
    zip: input.zip,
    territoryCode: "IN",
    phoneNumber: input.phone || null,
  };
}

async function refreshAccessToken(): Promise<string | undefined> {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) return undefined;

  const config = await getOidcConfig();
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    client_id: CUSTOMER_ACCOUNT_CLIENT_ID,
    refresh_token: refreshToken,
  });
  const res = await fetch(config.token_endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!res.ok) {
    await clearTokenCookies();
    return undefined;
  }
  const payload = await res.json();
  await setTokenCookies({
    accessToken: payload.access_token,
    refreshToken: payload.refresh_token,
    idToken: payload.id_token,
    expiresIn: payload.expires_in,
  });
  return payload.access_token as string;
}

/** Null when there's no session, or the refresh token has been revoked. */
async function getValidAccessToken(): Promise<string | undefined> {
  if (await isAccessTokenStale()) return refreshAccessToken();
  return getAccessToken();
}

async function customerAccountRequest<T>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  const token = await getValidAccessToken();
  if (!token) throw new CustomerError("Not signed in.");

  const endpoint = await getCustomerAccountGraphqlEndpoint();
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: token },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (json.errors) {
    throw new Error(`Customer Account API error: ${JSON.stringify(json.errors)}`);
  }
  return json.data as T;
}

function assertNoUserErrors(errors: UserError[], action: string): void {
  if (errors.length) throw new CustomerError(errors[0]!.message);
}

/** Null when there's no session (signed out, or the refresh token is dead). */
export async function getCustomer(): Promise<Customer | null> {
  if (!(await getValidAccessToken())) return null;

  const data = await customerAccountRequest<{ customer: RawCustomer | null }>(CUSTOMER_QUERY);
  if (!data.customer) return null;

  return {
    firstName: data.customer.firstName,
    lastName: data.customer.lastName,
    email: data.customer.emailAddress?.emailAddress ?? "",
    phone: data.customer.phoneNumber?.phoneNumber ?? null,
    numberOfOrders: data.customer.orders.edges.length,
    defaultAddressId: data.customer.defaultAddress?.id ?? null,
    addresses: data.customer.addresses.edges.map((e) => toAddress(e.node)),
    orders: data.customer.orders.edges.map(({ node }) => ({
      name: node.name,
      processedAt: node.createdAt,
      financialStatus: node.financialStatus,
      fulfillmentStatus: node.fulfillmentStatus,
      total: Number(node.totalPrice.amount),
    })),
  };
}

export async function updateProfile(input: { firstName: string; lastName: string }): Promise<void> {
  const data = await customerAccountRequest<{
    customerUpdate: { customer: unknown; userErrors: UserError[] };
  }>(CUSTOMER_UPDATE, { input: { firstName: input.firstName, lastName: input.lastName } });
  assertNoUserErrors(data.customerUpdate.userErrors, "Profile update");
}

export async function createAddress(address: AddressInput, makeDefault = false): Promise<Address> {
  const data = await customerAccountRequest<{
    customerAddressCreate: { customerAddress: RawAddress | null; userErrors: UserError[] };
  }>(ADDRESS_CREATE, { address: toAddressInput(address), defaultAddress: makeDefault });
  assertNoUserErrors(data.customerAddressCreate.userErrors, "Add address");
  if (!data.customerAddressCreate.customerAddress) throw new Error("Add address failed: no address returned");
  return toAddress(data.customerAddressCreate.customerAddress);
}

export async function updateAddress(id: string, address: AddressInput): Promise<Address> {
  const data = await customerAccountRequest<{
    customerAddressUpdate: { customerAddress: RawAddress | null; userErrors: UserError[] };
  }>(ADDRESS_UPDATE, { addressId: id, address: toAddressInput(address) });
  assertNoUserErrors(data.customerAddressUpdate.userErrors, "Update address");
  if (!data.customerAddressUpdate.customerAddress) throw new Error("Update address failed: no address returned");
  return toAddress(data.customerAddressUpdate.customerAddress);
}

export async function deleteAddress(id: string): Promise<void> {
  const data = await customerAccountRequest<{
    customerAddressDelete: { deletedAddressId: string | null; userErrors: UserError[] };
  }>(ADDRESS_DELETE, { addressId: id });
  assertNoUserErrors(data.customerAddressDelete.userErrors, "Delete address");
}

export async function setDefaultAddress(id: string): Promise<void> {
  const data = await customerAccountRequest<{
    customerAddressUpdate: { customerAddress: RawAddress | null; userErrors: UserError[] };
  }>(ADDRESS_UPDATE, { addressId: id, defaultAddress: true });
  assertNoUserErrors(data.customerAddressUpdate.userErrors, "Set default address");
}

