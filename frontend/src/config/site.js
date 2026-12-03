const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const siteConfig = {
  brand: {
    name: process.env.NEXT_PUBLIC_BRAND_NAME || "Iraaitaa",
    tagline: process.env.NEXT_PUBLIC_BRAND_TAGLINE || "Fine Jewellery Atelier",
    description:
      "Handcrafted fine jewellery designed with timeless proportions, quiet elegance, and enduring craftsmanship.",
    copyrightStartYear: 2026,
  },
  urls: {
    siteUrl: rawSiteUrl.replace(/\/+$/, ""),
    apiBaseUrl: (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/+$/, ""),
  },
  seo: {
    allowIndexing: process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true",
    defaultTitle: "Iraaitaa — Fine Jewellery Atelier",
    titleTemplate: "%s | Iraaitaa",
    defaultDescription:
      "Explore handcrafted rings, earrings, necklaces, bracelets, bangles, pendants, and curated fine jewellery collections.",
  },
  contact: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "iraaitaa2024@gmail.com",
    phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "+91 70486 32024",
    whatsappNumber: (
      process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "917048632024"
    ).replace(/\D/g, ""),
    address:
      process.env.NEXT_PUBLIC_SHOWROOM_ADDRESS ||
      "Atelier Showroom Address (Configurable)",
    hours: "Monday – Saturday, 11:00 AM – 7:30 PM IST",
  },
  social: [
    {
      label: "Instagram",
      href: "https://www.instagram.com/iraaitaa24?utm_source=ig_web_button_share_sheet&cnvx=ZDNlZDc0MzIxNw==",
      handle: "@iraaitaa24",
    },
    { label: "Pinterest", href: "https://pinterest.com", handle: "@iraaitaa" },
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
