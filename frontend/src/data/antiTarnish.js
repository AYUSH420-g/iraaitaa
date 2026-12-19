export const ANTI_TARNISH_CONTENT = {
  title: "Anti-Tarnish Jewellery",
  tagline: "Timeless Shine. Everyday Luxury.",
  whatIs: {
    heading: "What Is Anti-Tarnish Jewellery?",
    body: "Anti-tarnish jewellery is crafted using corrosion-resistant metals and protective coatings that help prevent fading, darkening and oxidation caused by water, sweat and air, keeping your jewellery beautiful for longer.",
  },
  materials: {
    heading: "Materials & Craftsmanship",
    subheading: "Beautifully Crafted. Built to Last.",
    body: "Premium materials such as 316L stainless steel and titanium, combined with advanced PVD coating, rhodium plating and protective finishes, enhance durability and long-lasting shine.",
  },
  closingTagline: "Wear It. Love It. Shine Every Day.",
};

export const ANTI_TARNISH_BENEFITS = [
  {
    id: "long-lasting-shine",
    icon: "Sparkles",
    title: "Long-Lasting Shine",
    description: "Resists fading, darkening and discolouration.",
  },
  {
    id: "water-sweat-resistant",
    icon: "Droplets",
    title: "Water & Sweat Resistant",
    description: "Perfect for everyday wear.",
  },
  {
    id: "skin-friendly",
    icon: "HeartHandshake",
    title: "Skin-Friendly",
    description: "Designed for comfortable daily wear.",
  },
  {
    id: "superior-durability",
    icon: "ShieldCheck",
    title: "Superior Durability",
    description: "Longer-lasting than conventional artificial jewellery.",
  },
  {
    id: "affordable-luxury",
    icon: "Gem",
    title: "Affordable Luxury",
    description: "Premium elegance at an affordable price.",
  },
  {
    id: "low-maintenance",
    icon: "Feather",
    title: "Low Maintenance",
    description: "A simple wipe keeps your jewellery looking radiant.",
  },
];

const ANTI_TARNISH_KEYWORDS = [
  "anti-tarnish",
  "anti tarnish",
  "316l",
  "pvd",
  "rhodium",
  "titanium",
];

/**
 * Determines whether a product belongs to Iraaitaa's anti-tarnish range.
 * Non-anti-tarnish artisanal/oxidised lines (e.g. Navratri oxidised/cowrie/fabric)
 * are excluded unless explicitly tagged or described as anti-tarnish.
 */
export function isAntiTarnishProduct(product) {
  if (!product) return false;

  const customTags = Array.isArray(product.customTags)
    ? product.customTags.map((t) => String(t).toLowerCase())
    : [];
  if (customTags.some((t) => t.includes("anti-tarnish") || t.includes("anti tarnish"))) {
    return true;
  }

  const combinedText = [
    product.name,
    product.description,
    product.metalType,
    product.purity,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (ANTI_TARNISH_KEYWORDS.some((kw) => combinedText.includes(kw))) {
    return true;
  }

  const categorySlug = String(product.category?.slug || "").toLowerCase();
  if (categorySlug === "navratri") {
    return false;
  }

  return true;
}
