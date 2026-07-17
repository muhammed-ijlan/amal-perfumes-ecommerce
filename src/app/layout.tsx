import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/features/cart/CartDrawer";
import { CATALOG } from "@/data/catalog";
import { SITE } from "@/config/site";
import { Providers } from "./providers";
import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
  fallback: ["Times New Roman", "serif"],
});

const sans = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-sans",
  display: "swap",
  fallback: ["Avenir Next", "Century Gothic", "sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Amal Perfumes — Authentic Arabian Fragrances",
    template: "%s · Amal Perfumes",
  },
  description:
    "Authentic Oudh, attar and Eau de Parfum from premium Middle-Eastern houses — 100% genuine, authorised partners, COD and pan-India delivery.",
  keywords: [
    "Amal Perfumes",
    "Arabian perfume",
    "oudh",
    "attar",
    "Lattafa",
    "Ahmed Al Maghribi",
    "Rasasi",
    "Afnan",
  ],
  openGraph: {
    title: "Amal Perfumes — Authentic Arabian Fragrances",
    description: "The essence of luxury, from the finest houses.",
    siteName: CATALOG.store.name,
    type: "website",
    images: [{ url: CATALOG.banners.heroDesktop }],
  },
};

export const viewport: Viewport = {
  themeColor: "#14100a",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>
        <Providers>
          <div className="flex min-h-dvh flex-col bg-surface-page [&>main]:[flex:1_0_auto]">
            <Header />
            {children}
            <Footer />
          </div>
          <CartDrawer />
        </Providers>
      </body>
    </html>
  );
}
