import { Suspense } from "react";
import { Playfair_Display, Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import StorefrontShell from "@/components/layout/StorefrontShell";
import JsonLd from "@/components/seo/JsonLd";
import { siteConfig } from "@/config/site";
import { getSiteSettings } from "@/services/siteService";
import { getNavigationCategories } from "@/services/categoryService";
import { toAbsoluteUrl } from "@/utils/seo";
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
  keywords: siteConfig.seo.keywords,
  applicationName: siteConfig.brand.name,
  authors: [{ name: siteConfig.brand.name, url: siteConfig.urls.siteUrl }],
  creator: siteConfig.brand.name,
  publisher: siteConfig.brand.name,
  category: "Fine Jewellery & Anti-Tarnish Accessories",
  alternates: {
    canonical: "/",
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  robots: siteConfig.seo.allowIndexing
    ? {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-image-preview": "large",
          "max-snippet": -1,
          "max-video-preview": -1,
        },
      }
    : { index: false, follow: false },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteConfig.urls.siteUrl,
    siteName: siteConfig.brand.name,
    title: siteConfig.seo.defaultTitle,
    description: siteConfig.seo.defaultDescription,
    images: [
      {
        url: toAbsoluteUrl(siteConfig.seo.defaultOgImage),
        alt: `${siteConfig.brand.name} — ${siteConfig.brand.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.seo.defaultTitle,
    description: siteConfig.seo.defaultDescription,
    images: [toAbsoluteUrl(siteConfig.seo.defaultOgImage)],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FAF9F6",
};

export default async function RootLayout({ children }) {
  const isVercelRuntime = Boolean(
    process.env.VERCEL || process.env.NEXT_PUBLIC_VERCEL_ENV
  );
  const [siteSettings, categories] = await Promise.all([
    getSiteSettings(),
    getNavigationCategories(),
  ]);
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "JewelryStore",
    name: siteConfig.brand.name,
    description: siteConfig.seo.defaultDescription,
    url: siteConfig.urls.siteUrl,
    image: toAbsoluteUrl(siteConfig.seo.defaultOgImage),
    email: siteConfig.contact.email,
    telephone: siteConfig.contact.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.contact.address,
      addressLocality: "Ahmedabad",
      addressRegion: "GJ",
      addressCountry: "IN",
    },
    sameAs: siteConfig.social.map((s) => s.href).filter(Boolean),
    priceRange: "₹₹",
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.brand.name,
    url: siteConfig.urls.siteUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteConfig.urls.siteUrl}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <html
      lang="en"
      className={`${playfairDisplay.variable} ${inter.variable} h-full`}
    >
      <head>
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
        <link
          rel="preconnect"
          href="https://res.cloudinary.com"
          crossOrigin="anonymous"
        />
      </head>
      <body className="flex min-h-full flex-col bg-bg-primary font-sans text-ink antialiased">
        <JsonLd data={organizationSchema} />
        <JsonLd data={websiteSchema} />
        <StorefrontShell
          initialPopup={siteSettings.welcomePopup}
          header={<Header initialCategories={categories} />}
          footer={
            <Suspense fallback={<div className="h-64 bg-bg-secondary" />}>
              <Footer />
            </Suspense>
          }
        >
          {children}
        </StorefrontShell>
        {isVercelRuntime ? <Analytics /> : null}
      </body>
    </html>
  );
}
