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
    image: "/images/cat-bangles.jpg",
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
    image: "/images/editorial-flatlay.jpg",
    alt: "Curated flatlay of 18K gold rings, layered chains, and oatmeal linen jewellery box",
    caption: "Morning Stack — Rings & Fine Chains",
    href: ROUTES.CATEGORY("rings"),
  },
  {
    id: "gal-2",
    image: "/images/cat-earrings.jpg",
    alt: "22K gold and freshwater pearl drop earrings resting on cream linen",
    caption: "Luminous Pearl Drop Silhouettes",
    href: ROUTES.CATEGORY("earrings"),
  },
  {
    id: "gal-3",
    image: "/images/cat-bracelets.jpg",
    alt: "18K rose gold pavé diamond tennis bracelet on honed marble",
    caption: "Rose Gold Tennis Elegance",
    href: ROUTES.CATEGORY("bracelets"),
  },
  {
    id: "gal-4",
    image: "/images/occasion-bridal.jpg",
    alt: "Bride's hands wearing delicate gold rings and sleek gold kadas against ivory silk",
    caption: "The Bridal Kada Edit",
    href: ROUTES.CATEGORY("kada"),
  },
  {
    id: "gal-5",
    image: "/images/cat-pendants.jpg",
    alt: "Emerald-cut diamond pendant necklace on warm veined alabaster",
    caption: "Minimalist Solitaire Pendants",
    href: ROUTES.CATEGORY("neckpiece"),
  },
  {
    id: "gal-6",
    image: "/images/cat-sets.jpg",
    alt: "22K gold bridal choker and matching jhumka earrings on beige velvet",
    caption: "Heirloom Bridal Suite",
    href: ROUTES.CATEGORY("neckpiece"),
  },
];
