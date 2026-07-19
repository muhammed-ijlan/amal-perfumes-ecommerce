import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCustomer } from "@/lib/shopify/customer";
import { AccountView } from "@/features/account/AccountView";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "My Account",
  description: "Your Amal Perfumes account — profile and order history.",
};

/** Reads the httpOnly session cookie — always rendered per-request. */
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const customer = await getCustomer();
  if (!customer) redirect(ROUTES.login);

  return <AccountView customer={customer} />;
}
