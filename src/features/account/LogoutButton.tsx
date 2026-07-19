"use client";

import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";

/** Full navigation (not fetch) — logout has to follow real redirects through
 *  Shopify's hosted end-session endpoint and back. */
export function LogoutButton() {
  return (
    <Button variant="outline" inverse onClick={() => window.location.assign(ROUTES.logout)}>
      Sign Out
    </Button>
  );
}
