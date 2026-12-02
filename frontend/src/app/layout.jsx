import { Suspense } from "react";
import { Playfair_Display, Inter } from "next/font/google";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import StorefrontShell from "@/components/layout/StorefrontShell";
import { siteConfig } from "@/config/site";
import "./globals.css";

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(siteConfig.urls.siteUrl),
  title: {
    default: siteConfig.seo.defaultTitle,
    template: siteConfig.seo.titleTemplate,
  },
  description: siteConfig.seo.defaultDescription,
  applicationName: siteConfig.brand.name,
  robots: siteConfig.seo.allowIndexing
    ? { index: true, follow: true }
    : { index: false, follow: false },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: siteConfig.brand.name,
    title: siteConfig.seo.defaultTitle,
    description: siteConfig.seo.defaultDescription,
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FAF9F6",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${playfairDisplay.variable} ${inter.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-bg-primary font-sans text-ink antialiased">
        <StorefrontShell
          header={
            <Suspense
              fallback={
                <div className="h-[108px] border-b border-border-subtle bg-surface" />
              }
            >
              <Header />
            </Suspense>
          }
          footer={
            <Suspense fallback={<div className="h-64 bg-bg-secondary" />}>
              <Footer />
            </Suspense>
          }
        >
          {children}
        </StorefrontShell>
      </body>
    </html>
  );
}
