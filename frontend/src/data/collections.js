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
    href: ROUTES.CATEGORY("jewellery-sets"),
  },
];

export const occasionsData = [
  {
    id: "occ-wedding",
    title: "Wedding & Bridal",
    description: "Heirloom 22K suites and statement chokers.",
    image: "/images/occasion-bridal.jpg",
    href: ROUTES.CATEGORY("jewellery-sets"),
  },
  {
    id: "occ-everyday",
    title: "Everyday Elegance",
    description: "Minimalist pendants, fine bands, and light hoops.",
    image: "/images/cat-pendants.jpg",
    href: ROUTES.CATEGORY("pendants"),
  },
  {
    id: "occ-festive",
    title: "Festive Celebrations",
    description: "Sculptural bangles, jhumkas, and layered necklaces.",
    image: "/images/cat-bangles.jpg",
    href: ROUTES.CATEGORY("bangles"),
  },
  {
    id: "occ-gifting",
    title: "Thoughtful Gifting",
    description: "Signature boxed bracelets, rings, and keepsakes.",
    image: "/images/editorial-flatlay.jpg",
    href: ROUTES.CATEGORY("bracelets"),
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
    id: "benefit-craft",
    icon: "Gem",
    title: "Artisanal Precision",
    description:
      "Every silhouette is hand-finished in small atelier batches with clean proportions and balanced weight.",
  },
  {
    id: "benefit-transparent",
    icon: "Scale",
    title: "Transparent Specifications",
    description:
      "Clear metal purity, gram weight, and gemstone notes displayed openly on every piece.",
  },
  {
    id: "benefit-concierge",
    icon: "MessageCircle",
    title: "Personal Jewellery Concierge",
    description:
      "Direct WhatsApp and showroom consultations for sizing guidance, gifting, and bespoke enquiries.",
  },
  {
    id: "benefit-packaging",
    icon: "PackageCheck",
    title: "Signature Keepsake Packaging",
    description:
      "Presented in linen-lined protective jewellery boxes ready for milestone gifting and safekeeping.",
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
    href: ROUTES.CATEGORY("bangles"),
  },
  {
    id: "gal-5",
    image: "/images/cat-pendants.jpg",
    alt: "Emerald-cut diamond pendant necklace on warm veined alabaster",
    caption: "Minimalist Solitaire Pendants",
    href: ROUTES.CATEGORY("pendants"),
  },
  {
    id: "gal-6",
    image: "/images/cat-sets.jpg",
    alt: "22K gold bridal choker and matching jhumka earrings on beige velvet",
    caption: "Heirloom Bridal Suite",
    href: ROUTES.CATEGORY("jewellery-sets"),
  },
];
