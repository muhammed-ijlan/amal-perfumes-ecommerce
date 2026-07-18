import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginView } from "@/features/account/AuthForms";
import { getCustomerToken } from "@/lib/shopify/session";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your Amal Perfumes account.",
};

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getCustomerToken()) redirect(ROUTES.account);
  return <LoginView />;
}
