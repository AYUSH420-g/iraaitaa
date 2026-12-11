const defaultProdUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "https://iraaitaa.com";

const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NODE_ENV === "production"
    ? defaultProdUrl
    : "http://localhost:3000");

const allowIndexing =
  process.env.NEXT_PUBLIC_ALLOW_INDEXING === "false"
    ? false
    : process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true" ||
      (process.env.NODE_ENV === "production" &&
        process.env.VERCEL_ENV !== "preview");

export const siteConfig = {
  brand: {
    name: process.env.NEXT_PUBLIC_BRAND_NAME || "Iraaitaa",
    tagline:
      process.env.NEXT_PUBLIC_BRAND_TAGLINE ||
      "Elevate Your Style with Elegance",
    description:
      "Timeless, high-quality, anti-tarnish fine jewellery crafted for everyday luxury — rings, earrings, necklaces, bracelets, bangles, pendants, and bridal sets.",
    copyrightStartYear: 2026,
  },
  urls: {
    siteUrl: rawSiteUrl.replace(/\/+$/, ""),
    apiBaseUrl: (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/+$/, ""),
  },
  seo: {
    allowIndexing,
    defaultTitle:
      "Iraaitaa — Anti-Tarnish Fine Jewellery | Everyday Luxury in Gold & Silver",
    titleTemplate: "%s | Iraaitaa",
    defaultDescription:
      "Shop Iraaitaa for timeless, high-quality, anti-tarnish everyday luxury jewellery — handcrafted rings, earrings, necklaces, bracelets, bangles, pendants, and bridal sets in 18K/22K gold and 925 sterling silver.",
    defaultOgImage: "/images/hero-main.jpg",
    keywords: [
      "Iraaitaa",
      "Iraaitaa jewellery",
      "Iraaitaa jewelry",
      "anti-tarnish jewelry",
      "anti-tarnish jewellery",
      "tarnish-free jewelry",
      "waterproof jewelry",
      "everyday luxury jewelry",
      "affordable luxury jewellery",
      "daily wear jewellery",
      "hypoallergenic jewellery",
      "handcrafted fine jewellery",
      "18K gold jewellery",
      "22K gold jewellery",
      "925 sterling silver jewellery",
      "gold rings",
      "solitaire rings",
      "earrings",
      "drop earrings",
      "necklaces",
      "anti-tarnish neckpiece",
      "herringbone necklace",
      "snake chain necklace",
      "layered necklaces",
      "pendants",
      "statement earrings",
      "hoop earrings",
      "stud earrings",
      "bracelets",
      "bangles",
      "anti-tarnish kada",
      "bridal jewellery sets",
      "minimalist jewellery India",
      "waterproof gold plated jewellery India",
      "buy anti-tarnish jewellery online India",
      "gift jewellery India",
      "jewellery store Ahmedabad",
      "Navrangpura Ahmedabad jewellery",
    ],
  },
  contact: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "iraaitaa2024@gmail.com",
    phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "+91 70486 32024",
    whatsappNumber: (
      process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "917048632024"
    ).replace(/\D/g, ""),
    address:
      process.env.NEXT_PUBLIC_SHOWROOM_ADDRESS || "Navrangpura, Ahmedabad",
    hours: "Monday – Saturday, 11:00 AM – 7:30 PM IST",
  },
  social: [
    {
      label: "Instagram",
      href: "https://www.instagram.com/iraaitaa24?utm_source=ig_web_button_share_sheet&cnvx=ZDNlZDc0MzIxNw==",
      handle: "@iraaitaa24",
    },
    { label: "Facebook", href: "https://facebook.com", handle: "Iraaitaa" },
  ],
  currency: {
    code: "INR",
    locale: "en-IN",
    symbol: "₹",
  },
  pagination: {
    pageSize: 6,
  },
  search: {
    debounceMs: 350,
    minChars: 2,
    maxSuggestions: 6,
    cacheLimit: 25,
  },
  announcements: [
    "Bespoke Bridal & Fine Jewellery Consultations Available",
    "Complimentary Insured Pan-India Delivery on Select Atelier Pieces",
  ],
};

/**
 * Builds a pre-filled WhatsApp enquiry URL from configurable business settings.
 */
export function buildWhatsAppEnquiryUrl(message) {
  const number = siteConfig.contact.whatsappNumber;
  const text = encodeURIComponent(
    message || `Hello ${siteConfig.brand.name}, I would like to enquire about your fine jewellery collection.`
  );
  return `https://wa.me/${number}?text=${text}`;
}
