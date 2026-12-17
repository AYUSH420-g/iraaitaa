import { ROUTES } from "@/config/routes";

export const featuredCollectionsData = [
  {
    id: "col-everyday-gold",
    title: "The Everyday 18K Edit",
    subtitle: "Delicate chains, bezel solitaires, and featherlight studs built for daily wear.",
    tag: "Signature Line",
    image: "/images/cat-necklaces.jpg",
    href: `${ROUTES.PRODUCTS}?metal=18K+Yellow+Gold`,
  },
  {
    id: "col-rose-silver",
    title: "Rose Gold & 925 Silver",
    subtitle: "Luminous sterling silver and rose-toned silhouettes crafted for effortless gifting.",
    tag: "Contemporary Edit",
    image: "/images/prod-silver-earrings.jpg",
    href: `${ROUTES.PRODUCTS}?metal=925+Sterling+Silver`,
  },
  {
    id: "col-bridal-heirloom",
    title: "22K Bridal Heirloom",
    subtitle: "Hand-engraved kadas, temple-inspired chokers, and luminous pearl drops.",
    tag: "Atelier Craft",
    image: "/images/cat-sets.jpg",
    href: ROUTES.CATEGORY("neckpiece"),
  },
];

export const occasionsData = [
  {
    id: "occ-office-wear",
    title: "Everyday Office Wear",
    description: "Minimalist pendants, fine chains, and sleek daily essentials.",
    image:
      "https://res.cloudinary.com/sigmjnzw/image/upload/f_auto,q_auto/v1797241070/iraaitaa/products/gold-flat-herringbone-snake-chain-2.jpg",
    href: ROUTES.SUBCATEGORY("neckpiece", "everyday-and-office-minimal"),
  },
  {
    id: "occ-gym-swim",
    title: "Gym & Swim-Proof",
    description:
      "Waterproof, sweat-resistant anti-tarnish pieces built for active days.",
    image:
      "https://res.cloudinary.com/sigmjnzw/image/upload/f_auto,q_auto/v1797241073/iraaitaa/products/sleek-liquid-silver-flat-snake-chain-necklace-2.jpg",
    href: ROUTES.SUBCATEGORY("neckpiece", "snake-chains"),
  },
  {
    id: "occ-date-night",
    title: "Date Night",
    description:
      "Romantic layered chains, glowing pendants, and statement drops.",
    image:
      "https://res.cloudinary.com/sigmjnzw/image/upload/f_auto,q_auto/v1797241631/iraaitaa/products/double-layered-gold-clover-pendant-necklace-1.jpg",
    href: ROUTES.SUBCATEGORY("neckpiece", "layered-and-multi-strand-necklaces"),
  },
  {
    id: "occ-festive-ethnic",
    title: "Festive/Ethnic",
    description:
      "Sculptural kadas, traditional silhouettes, and celebratory pieces.",
    image: "/images/occasion-festive-ethnic.jpg",
    href: ROUTES.CATEGORY("kada"),
  },
];

export const priceEditsData = [
  { label: "Under ₹5,000", maxPrice: 5000, href: `${ROUTES.PRODUCTS}?maxPrice=5000` },
  { label: "Under ₹15,000", maxPrice: 15000, href: `${ROUTES.PRODUCTS}?maxPrice=15000` },
  { label: "Under ₹50,000", maxPrice: 50000, href: `${ROUTES.PRODUCTS}?maxPrice=50000` },
  { label: "Fine Bridal & Solitaires", minPrice: 50000, href: `${ROUTES.PRODUCTS}?minPrice=50000` },
];

export const brandBenefitsData = [
  {
    id: "benefit-anti-tarnish",
    icon: "Sparkles",
    title: "Enduring Anti-Tarnish Finish",
    description:
      "Crafted with advanced PVD coating over 316L stainless steel to resist fading, moisture, and everyday wear.",
  },
  {
    id: "benefit-waterproof",
    icon: "Droplets",
    title: "Waterproof & Sweat-Resistant",
    description:
      "Engineered for effortless daily wear—from humid commutes to workouts—without losing its rich metallic lustre.",
  },
  {
    id: "benefit-hypoallergenic",
    icon: "ShieldCheck",
    title: "Skin-Safe & Hypoallergenic",
    description:
      "100% nickel-free, lead-free, and gentle on sensitive skin, ensuring comfortable wear from morning to night.",
  },
  {
    id: "benefit-packaging",
    icon: "PackageCheck",
    title: "Signature Keepsake Packaging",
    description:
      "Presented in soft-lined protective pouches and boxes designed for effortless gifting and long-term safekeeping.",
  },
];

export const galleryFeedData = [
  {
    id: "gal-1",
    image: "/images/gallery-everyday-stack.jpg",
    alt: "Gold nail kada, crystal bangle, and mother-of-pearl clover bracelet styled on travertine stone",
    caption: "Everyday Wrist Stack — Kadas & Bracelets",
    href: ROUTES.CATEGORY("bracelets"),
  },
  {
    id: "gal-2",
    image: "/images/gallery-gold-hoops.jpg",
    alt: "Curated gold anti-tarnish hoop earrings arranged on cream silk",
    caption: "Everyday Gold Hoop Edit",
    href: ROUTES.CATEGORY("earrings"),
  },
  {
    id: "gal-3",
    image: "/images/gallery-sculptural-earrings.jpg",
    alt: "Sculptural gold statement studs, bows, and floral earrings on studio paper",
    caption: "Sculptural Studs & Statement Drops",
    href: ROUTES.CATEGORY("earrings"),
  },
  {
    id: "gal-4",
    image: "/images/gallery-layered-necklaces.jpg",
    alt: "Layered gold chains, bow and heart pendants, and pearl necklace in a linen tray",
    caption: "Minimalist Chains & Layered Neckpieces",
    href: ROUTES.CATEGORY("neckpiece"),
  },
];
