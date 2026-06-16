import type { NextConfig } from "next";

/**
 * Product & campaign imagery is hot-linked from the live Shopify CDN (see the
 * design handoff's assets/README). We allow only those two hosts through the
 * Next image optimizer; if assets are ever brought in-house, drop the patterns.
 */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.shopify.com" },
      { protocol: "https", hostname: "amalperfumes.com" },
    ],
  },
};

export default nextConfig;
