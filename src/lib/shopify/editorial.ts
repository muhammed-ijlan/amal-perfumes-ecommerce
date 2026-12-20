import "server-only";
import { publicPreview, shopifyClient } from "./client";
import { SITE_CONTENT } from "@/data/site-content";

type Field = { key: string; value: string; reference?: { image?: { url: string } } | null };
const QUERY = `query StorefrontSettings {
  metaobject(handle: { type: "storefront_settings", handle: "main" }) {
    fields { key value reference { ... on MediaImage { image { url } } } }
  }
}`;

// An unpublished or absent settings entry must never take down the catalog.
export async function getEditorial() {
  const { store, banners } = SITE_CONTENT;
  if (publicPreview) return { store, banners };
  try {
    const { data, errors } = await shopifyClient.request<{ metaobject: { fields: Field[] } | null }>(QUERY);
    if (errors) throw new Error("Settings query failed");
    const fields = new Map(data?.metaobject?.fields.map(f => [f.key, f]));
    const text = (key: string) => fields.get(key)?.value.trim();
    const image = (key: string) => fields.get(key)?.reference?.image?.url;
    return {
      store: {
        ...store,
        announcement: text("announcement"),
        codNotice: text("cod_notice") || store.codNotice,
        vision: text("vision") || store.vision,
        address: text("address") || store.address,
        email: text("email") || store.email,
        heroHeading: text("hero_heading"),
        heroDescription: text("hero_description"),
      },
      banners: {
        ...banners,
        heroDesktop: image("hero_desktop") || banners.heroDesktop,
        heroMobile: image("hero_mobile") || banners.heroMobile,
        vision: image("vision_image") || banners.vision,
        rasasiLattafa: image("promo_image") || banners.rasasiLattafa,
      },
    };
  } catch {
    console.warn("[shopify] Using default storefront copy and images");
    return { store, banners };
  }
}
