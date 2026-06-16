import { ROUTES } from "./routes";

export interface NavItem {
  label: string;
  href: string;
}

/** Primary header navigation, mirroring the live site (Home / Brands / Contact). */
export const PRIMARY_NAV: readonly NavItem[] = [
  { label: "Home", href: ROUTES.home },
  { label: "Brands", href: ROUTES.brands },
  { label: "Contact Us", href: ROUTES.contact },
];
