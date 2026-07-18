import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { ROUTES } from "@/constants/routes";
import { formatINR } from "@/lib/format";
import type { Customer } from "@/lib/shopify/customer";
import { LogoutButton } from "./LogoutButton";
import { ProfileForm } from "./ProfileForm";
import { AddressBook } from "./AddressBook";

const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

const label = (value: string | null) =>
  value ? value.replaceAll("_", " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) : "—";

/** Account dashboard — live Shopify customer profile, order history, editable
 *  profile details and saved addresses. */
export function AccountView({ customer }: { customer: Customer }) {
  const name = [customer.firstName, customer.lastName].filter(Boolean).join(" ") || customer.email;

  return (
    <main className="bg-surface-page">
      <section className="bg-surface-inverse border-b border-line-on-dark">
        <Container className="flex flex-wrap items-end justify-between gap-6 py-12">
          <div className="flex flex-col gap-2.5">
            <nav className="flex gap-2 whitespace-nowrap font-sans text-2xs tracking-caps uppercase text-text-on-dark-muted">
              <Link href={ROUTES.home}>Home</Link>
              <span>/</span>
              <span className="text-gold-300">Account</span>
            </nav>
            <h1 className="text-ivory-50 text-3xl">Welcome, {name}</h1>
            <p className="font-sans text-base text-text-on-dark-muted">{customer.email}</p>
          </div>
          <LogoutButton />
        </Container>
      </section>

      <Container as="section" className="flex flex-col gap-16 pt-16 pb-24">
        <div className="flex flex-col gap-6">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-2xl">Order History</h2>
            <span className="font-sans text-sm text-text-muted">
              {customer.numberOfOrders} order{customer.numberOfOrders === 1 ? "" : "s"}
            </span>
          </div>

          {customer.orders.length === 0 ? (
            <div className="flex flex-col items-start gap-4 rounded-sm border border-line bg-surface-card p-8 shadow-card">
              <p className="font-sans text-base text-text-muted">
                No orders yet — your story with us begins with a single scent.
              </p>
              <Link
                href={ROUTES.shop}
                className="border-b border-gold-500 pb-[3px] font-sans text-xs font-medium tracking-caps uppercase text-text-accent"
              >
                Browse All Fragrances
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-sm border border-line bg-surface-card shadow-card">
              <table className="w-full border-collapse font-sans text-sm">
                <thead>
                  <tr className="border-b border-line text-left">
                    {["Order", "Date", "Payment", "Fulfillment", "Total"].map((heading) => (
                      <th
                        key={heading}
                        className="px-6 py-4 font-sans text-2xs font-medium tracking-caps uppercase text-text-faint"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {customer.orders.map((order) => (
                    <tr key={order.name} className="border-b border-line last:border-b-0">
                      <td className="px-6 py-4 font-display text-base text-text-display">{order.name}</td>
                      <td className="px-6 py-4 text-text-muted">
                        {dateFormat.format(new Date(order.processedAt))}
                      </td>
                      <td className="px-6 py-4 text-text-muted">{label(order.financialStatus)}</td>
                      <td className="px-6 py-4 text-text-muted">{label(order.fulfillmentStatus)}</td>
                      <td className="px-6 py-4 font-medium text-text-body">{formatINR(order.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6 border-t border-line pt-16">
          <h2 className="text-2xl">Profile Details</h2>
          <ProfileForm customer={customer} />
        </div>

        <div className="flex flex-col gap-6 border-t border-line pt-16">
          <h2 className="text-2xl">Saved Addresses</h2>
          <AddressBook addresses={customer.addresses} defaultAddressId={customer.defaultAddressId} />
        </div>
      </Container>
    </main>
  );
}
