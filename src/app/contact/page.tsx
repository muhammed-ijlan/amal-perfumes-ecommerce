import type { Metadata } from "next";
import { ContactView } from "@/features/contact/ContactView";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Reach Amal Perfumes — store address in Bengaluru, WhatsApp, email and Instagram. partial COD and pan-India delivery.",
};

export default function ContactPage() {
  return <ContactView />;
}
