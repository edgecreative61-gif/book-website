import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Hanken_Grotesk } from "next/font/google";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { StoreHydrator } from "@/stores/hydrate";
import { book } from "@/lib/book";
import { siteConfig } from "@/lib/site";
import "./globals.css";

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-bodoni",
  display: "swap",
});

const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken", display: "swap" });

const title = `${book.title} by ${book.authorName}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: title, template: `%s | ${book.title}` },
  description: book.summary,
  applicationName: siteConfig.name,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: siteConfig.name, locale: siteConfig.locale, url: "/", title, description: book.summary },
  twitter: { card: "summary_large_image", title, description: book.summary },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#13112b", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bodoni.variable} ${hanken.variable}`}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-gilt focus:px-4 focus:py-2 focus:text-midnight"
        >
          Skip to content
        </a>
        <StoreHydrator />
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <CartDrawer />
      </body>
    </html>
  );
}
