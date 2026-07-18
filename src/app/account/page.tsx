import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCustomer } from "@/lib/shopify/customer";
import { getCustomerToken } from "@/lib/shopify/session";
import { AccountView } from "@/features/account/AccountView";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "My Account",
  description: "Your Amal Perfumes account — profile and order history.",
};

/** Reads the httpOnly session cookie — always rendered per-request. */
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const token = await getCustomerToken();
  if (!token) redirect(ROUTES.login);

  const customer = await getCustomer(token);
  if (!customer) redirect(ROUTES.login);

  return <AccountView customer={customer} />;
}
