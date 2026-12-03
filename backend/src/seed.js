import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { connectDatabase, disconnectDatabase } from "./config/database.js";
import { Admin } from "./models/Admin.model.js";
import { SiteSettings } from "./models/SiteSettings.model.js";
import { Category } from "./models/Category.model.js";
import { Subcategory } from "./models/Subcategory.model.js";
import { Product } from "./models/Product.model.js";
import { ProductImage } from "./models/ProductImage.model.js";
import { hashPassword } from "./utils/password.js";
import { SEED_PRODUCTS } from "./seedProductsData.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../.env") });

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

  await connectDatabase();

  const passwordHash = await hashPassword(password);

  const admin = await Admin.findOneAndUpdate(
    { email },
    { $set: { email, passwordHash, isActive: true } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  await SiteSettings.findOneAndUpdate(
    { key: "global" },
    {
      $setOnInsert: {
        key: "global",
        isSiteOnline: true,
        maintenanceMessage:
          "Our storefront is currently undergoing scheduled maintenance. Please check back shortly.",
        updatedBy: admin._id,
      },
    },
    { upsert: true, new: true }
  );

  const categoryMap = new Map();
  const subcategoryMap = new Map();

  for (const cat of INITIAL_CATEGORIES) {
    const catDoc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      {
        $setOnInsert: {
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
      },
      { upsert: true, new: true }
    );
    categoryMap.set(cat.slug, catDoc);

    for (const sub of cat.subcategories) {
      const subDoc = await Subcategory.findOneAndUpdate(
        { categoryId: catDoc._id, slug: sub.slug },
        {
          $setOnInsert: {
            categoryId: catDoc._id,
            name: sub.name,
            slug: sub.slug,
            displayOrder: sub.displayOrder,
            isActive: true,
            seoTitle: `${sub.name} — ${cat.name} | Iraaitaa`,
            metaDescription: `Explore ${sub.name.toLowerCase()} in our ${cat.name.toLowerCase()} collection.`,
          },
        },
        { upsert: true, new: true }
      );
      subcategoryMap.set(`${cat.slug}:${sub.slug}`, subDoc);
    }
  }

  let seededProducts = 0;
  for (const prod of SEED_PRODUCTS) {
    const existing = await Product.findOne({ sku: prod.sku }).select("_id");
    if (existing) continue;

    const catDoc = categoryMap.get(prod.categorySlug);
    const subDoc = subcategoryMap.get(
      `${prod.categorySlug}:${prod.subcategorySlug}`
    );
    if (!catDoc || !subDoc) continue;

    const createdProd = await Product.create({
      categoryId: catDoc._id,
      subcategoryId: subDoc._id,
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
    });

    if (prod.images?.length) {
      await ProductImage.insertMany(
        prod.images.map((img, idx) => ({
          productId: createdProd._id,
          imageUrl: img.url,
          altText: img.alt || prod.name,
          displayOrder: idx,
          isPrimary: idx === 0,
        }))
      );
    }

    seededProducts += 1;
  }

  console.log(
    `Seeded MongoDB: admin (${admin.email}), SiteSettings, ${INITIAL_CATEGORIES.length} categories, subcategories, and ${seededProducts} new products.`
  );
}

main()
  .catch((err) => {
    console.error("Seed error:", err.message);
    process.exit(1);
  })
  .finally(async () => {
    await disconnectDatabase();
  });
