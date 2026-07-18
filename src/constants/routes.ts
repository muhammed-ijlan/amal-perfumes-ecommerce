/**
 * Centralised route map. Use these builders everywhere instead of hard-coding
 * paths so the URL scheme can change in one place.
 */
export const ROUTES = {
  home: "/",
  shop: "/shop",
  brands: "/brands",
  about: "/about",
  contact: "/contact",
  account: "/account",
  login: "/account/login",
  register: "/account/register",
  product: (handle: string) => `/products/${encodeURIComponent(handle)}`,
  collection: (handle: string) => `/collections/${encodeURIComponent(handle)}`,
  discover: (key: string) => `/discover/${encodeURIComponent(key)}`,
} as const;
