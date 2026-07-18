import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterView } from "@/features/account/AuthForms";
import { getCustomerToken } from "@/lib/shopify/session";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create your Amal Perfumes account.",
};

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  if (await getCustomerToken()) redirect(ROUTES.account);
  return <RegisterView />;
}
