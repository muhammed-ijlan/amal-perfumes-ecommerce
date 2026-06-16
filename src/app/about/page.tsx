import type { Metadata } from "next";
import { AboutView } from "@/features/about/AboutView";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "The vision behind Amal Perfumes — a Bengaluru maison of authentic Oudh, attar and Eau de Parfum from the Gulf's most celebrated houses. 100% genuine, authorised partners.",
};

export default function AboutPage() {
  return <AboutView />;
}
