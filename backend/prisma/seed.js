import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/utils/password.js";
import { SEED_PRODUCTS } from "./seedProductsData.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const prisma = new PrismaClient();

const INITIAL_CATEGORIES = [
  {
    name: "Rings",
    slug: "rings",
    image: "/images/cat-rings.jpg",
    imageAlt: "18K yellow gold solitaire diamond ring on travertine stone",
    description:
      "Solitaire rings, stackable eternity bands, and sculptural cocktail pieces crafted in 18K gold, rose gold, and 925 sterling silver.",
    displayOrder: 1,
    subcategories: [
      { name: "Solitaire Rings", slug: "solitaire-rings", displayOrder: 1 },
      { name: "Eternity Bands", slug: "eternity-bands", displayOrder: 2 },
      { name: "Cocktail Rings", slug: "cocktail-rings", displayOrder: 3 },
    ],
  },
  {
    name: "Earrings",
    slug: "earrings",
    image: "/images/cat-earrings.jpg",
    imageAlt: "22K gold and pearl drop earrings on warm cream linen",
    description:
      "Luminous pearl drops, everyday studs, and heirloom-inspired jhumkas balanced for all-day comfort.",
    displayOrder: 2,
    subcategories: [
      { name: "Drop & Pearl Earrings", slug: "drop-pearl-earrings", displayOrder: 1 },
      { name: "Studs & Tops", slug: "studs-tops", displayOrder: 2 },
      { name: "Jhumkas & Chandbalis", slug: "jhumkas-chandbalis", displayOrder: 3 },
    ],
  },
  {
    name: "Necklaces",
    slug: "necklaces",
    image: "/images/cat-necklaces.jpg",
    imageAlt: "Layered 18K gold diamond station necklace on ivory marble",
    description:
      "Delicate station chains, contemporary chokers, and modern mangalsutras designed for effortless layering.",
    displayOrder: 3,
    subcategories: [
      { name: "Layered & Station", slug: "layered-station", displayOrder: 1 },
      { name: "Chokers", slug: "chokers", displayOrder: 2 },
      { name: "Mangalsutras", slug: "mangalsutras", displayOrder: 3 },
    ],
  },
  {
    name: "Bracelets",
    slug: "bracelets",
    image: "/images/cat-bracelets.jpg",
    imageAlt: "18K rose gold pavé diamond tennis bracelet on honed marble",
    description:
      "Fluid tennis bracelets, fine link chains, and architectural cuffs finished with precision pavé detailing.",
    displayOrder: 4,
    subcategories: [
      { name: "Tennis Bracelets", slug: "tennis-bracelets", displayOrder: 1 },
      { name: "Chain & Charm", slug: "chain-charm", displayOrder: 2 },
      { name: "Cuff Bracelets", slug: "cuff-bracelets", displayOrder: 3 },
    ],
  },
  {
    name: "Bangles",
    slug: "bangles",
    image: "/images/cat-bangles.jpg",
    imageAlt: "Handcrafted 22K gold engraved bangles on warm sandstone",
    description:
      "Hand-engraved 22K gold bangles and contemporary kadas crafted to pair seamlessly across festive and daily wardrobes.",
    displayOrder: 5,
    subcategories: [
      { name: "Engraved Gold Bangles", slug: "engraved-gold-bangles", displayOrder: 1 },
      { name: "Kadas", slug: "kadas", displayOrder: 2 },
      { name: "Daily-Wear Bangles", slug: "daily-wear-bangles", displayOrder: 3 },
    ],
  },
  {
    name: "Pendants",
    slug: "pendants",
    image: "/images/cat-pendants.jpg",
    imageAlt: "Emerald-cut diamond pendant on warm veined alabaster",
    description:
      "Minimalist solitaire drops, nature-inspired motifs, and fine everyday pendants suspended on delicate chains.",
    displayOrder: 6,
    subcategories: [
      { name: "Solitaire Pendants", slug: "solitaire-pendants", displayOrder: 1 },
      { name: "Minimalist Everyday", slug: "minimalist-everyday", displayOrder: 2 },
      { name: "Floral & Motif", slug: "floral-motif", displayOrder: 3 },
    ],
  },
  {
    name: "Jewellery Sets",
    slug: "jewellery-sets",
    image: "/images/cat-sets.jpg",
    imageAlt: "22K gold bridal choker and matching jhumka set on beige velvet",
    description:
      "Harmoniously paired bridal chokers, festive necklace suites, and curated gift sets presented in signature atelier boxes.",
    displayOrder: 7,
    subcategories: [
      { name: "Bridal Choker Sets", slug: "bridal-choker-sets", displayOrder: 1 },
      { name: "Festive Necklace Sets", slug: "festive-necklace-sets", displayOrder: 2 },
      { name: "Curated Gift Sets", slug: "curated-gift-sets", displayOrder: 3 },
    ],
  },
];

async function main() {
  const email = process.env.ADMIN_SEED_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_SEED_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD must be set in .env before running seed."
    );
  }

  if (password.length < 10) {
    throw new Error("ADMIN_SEED_PASSWORD must be at least 10 characters long.");
  }

  const passwordHash = await hashPassword(password);

  const admin = await prisma.admin.upsert({
    where: { email },
    update: {
      passwordHash,
      isActive: true,
    },
    create: {
      email,
      passwordHash,
      isActive: true,
    },
  });

  await prisma.siteSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      isSiteOnline: true,
      maintenanceMessage:
        "Our storefront is currently undergoing scheduled maintenance. Please check back shortly.",
      updatedBy: admin.id,
    },
  });

  for (const cat of INITIAL_CATEGORIES) {
    const createdCategory = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: {
        name: cat.name,
        slug: cat.slug,
        image: cat.image,
        imageAlt: cat.imageAlt,
        description: cat.description,
        displayOrder: cat.displayOrder,
        isActive: true,
        seoTitle: `${cat.name} | Iraaitaa`,
        metaDescription: cat.description,
      },
    });

    for (const sub of cat.subcategories) {
      await prisma.subcategory.upsert({
        where: {
          categoryId_slug: {
            categoryId: createdCategory.id,
            slug: sub.slug,
          },
        },
        update: {},
        create: {
          categoryId: createdCategory.id,
          name: sub.name,
          slug: sub.slug,
          displayOrder: sub.displayOrder,
          isActive: true,
          seoTitle: `${sub.name} — ${cat.name} | Iraaitaa`,
          metaDescription: `Explore ${sub.name.toLowerCase()} in our ${cat.name.toLowerCase()} collection.`,
        },
      });
    }
  }

  // Seed initial jewellery products if not already created by SKU
  const allCategories = await prisma.category.findMany({
    include: { subcategories: true },
  });
  const categoryMap = new Map(allCategories.map((c) => [c.slug, c]));

  let seededProducts = 0;
  for (const prod of SEED_PRODUCTS) {
    const existingProduct = await prisma.product.findUnique({
      where: { sku: prod.sku },
      select: { id: true },
    });
    if (existingProduct) continue;

    const category = categoryMap.get(prod.categorySlug);
    const subcategory = category?.subcategories.find(
      (s) => s.slug === prod.subcategorySlug
    );
    if (!category || !subcategory) continue;

    await prisma.product.create({
      data: {
        categoryId: category.id,
        subcategoryId: subcategory.id,
        name: prod.name,
        slug: prod.slug,
        sku: prod.sku,
        price: prod.price,
        originalPrice: prod.originalPrice,
        shortDescription: prod.shortDescription,
        description: prod.description,
        metalType: prod.metalType,
        purity: prod.purity,
        weight: prod.weight,
        weightUnit: prod.weightUnit,
        size: prod.size,
        gemstone: prod.gemstone,
        availability: prod.availability,
        isFeatured: prod.isFeatured,
        isNewArrival: prod.isNewArrival,
        isBestSeller: prod.isBestSeller,
        isActive: prod.isActive,
        displayOrder: prod.displayOrder,
        seoTitle: `${prod.name} | Iraaitaa`,
        metaDescription: prod.shortDescription || prod.description.slice(0, 155),
        images: prod.images?.length
          ? {
              create: prod.images.map((img, idx) => ({
                imageUrl: img.url,
                altText: img.alt || prod.name,
                displayOrder: idx,
                isPrimary: idx === 0,
              })),
            }
          : undefined,
      },
    });
    seededProducts += 1;
  }

  console.log(
    `Seeded admin (${admin.email}), SiteSettings, ${INITIAL_CATEGORIES.length} categories, subcategories, and ${seededProducts} new products.`
  );
}

main()
  .catch((err) => {
    console.error("Seed error:", err.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
