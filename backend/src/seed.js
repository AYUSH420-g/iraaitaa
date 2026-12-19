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
    name: "Earrings",
    slug: "earrings",
    image: "/images/category-earrings.jpg",
    imageAlt: "Gold hoop earrings with pearl accents",
    description:
      "Anti-tarnish earrings are designed to resist the dulling, oxidation, and color shift caused by air, sweat, and humidity—so you all get everyday shine without constant polishing.",
    displayOrder: 1,
    subcategories: [
      { name: "Hoops", slug: "hoops", displayOrder: 1 },
      { name: "Studs", slug: "studs", displayOrder: 2 },
      { name: "Drops & Danglers", slug: "drops-danglers", displayOrder: 3 },
      { name: "Statement Style", slug: "statement-style", displayOrder: 4 },
      { name: "Traditional", slug: "traditional", displayOrder: 5 },
      { name: "Pearl", slug: "pearl", displayOrder: 6 },
      { name: "Diamond", slug: "diamond", displayOrder: 7 },
    ],
  },
  {
    name: "Rings",
    slug: "rings",
    image: "/images/category-rings.jpg",
    imageAlt: "Gold solitaire ring",
    description:
      "Built for daily wear without the usual green-finger or dulling drama. Crafted on a durable base with a protective finish—like 18K gold plating over 316L stainless steel—these rings hold their shine from desk hours to evening plans, whether worn solo or stacked.",
    displayOrder: 2,
    subcategories: [
      { name: "Dainty & Minimalist Rings", slug: "dainty-minimalist-rings", displayOrder: 1 },
      { name: "Statement Rings", slug: "statement-rings", displayOrder: 2 },
      { name: "Classic Bands", slug: "classic-bands", displayOrder: 3 },
      { name: "Beach Rings", slug: "beach-rings", displayOrder: 4 },
    ],
  },
  {
    name: "Neckpiece",
    slug: "neckpiece",
    image: "/images/category-neckpiece.jpg",
    imageAlt: "Gold herringbone pendant neckpiece",
    description:
      "Forget taking your jewelry off before every hand wash, workout, or humid commute. Crafted with an advanced anti-tarnish finish over a durable, skin-friendly base, this necklace is made to resist fading, dulling, and green-skin reactions.",
    displayOrder: 3,
    subcategories: [
      { name: "Plain and Chunky Chains", slug: "plain-and-chunky-chains", displayOrder: 1 },
      { name: "Layered and Multi-Strand Necklaces", slug: "layered-and-multi-strand-necklaces", displayOrder: 2 },
      { name: "Everyday and Office Minimal", slug: "everyday-and-office-minimal", displayOrder: 3 },
      { name: "Party and Statement Pieces", slug: "party-and-statement-pieces", displayOrder: 4 },
      { name: "Dainty Pendant Necklaces", slug: "dainty-pendant-necklaces", displayOrder: 5 },
      { name: "Heart Necklaces", slug: "heart-necklaces", displayOrder: 6 },
      { name: "Snake Chains", slug: "snake-chains", displayOrder: 7 },
    ],
  },
  {
    name: "Kada",
    slug: "kada",
    image: "/images/category-kada.jpg",
    imageAlt: "Gold minimalist cuff kada",
    description:
      "A classic kada upgraded for everyday durability. Forged from solid, heavy-gauge stainless steel with a scratch-resistant finish, this piece is built to handle daily wear without losing its edge or color. Whether you prefer a clean, polished band or a textured, heavyweight cuff, it brings understated confidence to both casual tees and tailored ethnic wear.",
    displayOrder: 4,
    subcategories: [
      { name: "Traditional Style Kadas", slug: "traditional-style-kadas", displayOrder: 1 },
      { name: "Minimalist and Sleek Kadas", slug: "minimalist-and-sleek-kadas", displayOrder: 2 },
      { name: "Nail and Screw Motif Kadas", slug: "nail-and-screw-motif-kadas", displayOrder: 3 },
      { name: "Clover and Designer-Inspired Kadas", slug: "clover-and-designer-inspired-kadas", displayOrder: 4 },
      { name: "Pearl and Beaded Kadas", slug: "pearl-and-beaded-kadas", displayOrder: 5 },
      { name: "Evil Eye and Charm Kadas", slug: "evil-eye-and-charm-kadas", displayOrder: 6 },
      { name: "Chunky and Statement Kadas", slug: "chunky-and-statement-kadas", displayOrder: 7 },
    ],
  },
  {
    name: "Bracelets",
    slug: "bracelets",
    image: "/images/category-bracelets.jpg",
    imageAlt: "Gold bezel-set stone chain bracelet",
    description:
      "Built for real life, this bracelet pairs a durable base with a protective finish that resists dulling and darkening. Wear it solo for a clean minimalist look or layer it with your favourite watch or bangles.",
    displayOrder: 5,
    subcategories: [
      { name: "Tennis Bracelets", slug: "tennis-bracelets", displayOrder: 1 },
      { name: "Chain and Link Bracelets", slug: "chain-and-link-bracelets", displayOrder: 2 },
      { name: "Pearl and Beaded Bracelets", slug: "pearl-and-beaded-bracelets", displayOrder: 3 },
      { name: "Tulip Bracelets", slug: "tulip-bracelets", displayOrder: 4 },
      { name: "Layered and Multi-Strand Bracelets", slug: "layered-and-multi-strand-bracelets", displayOrder: 5 },
      { name: "Charm and Motif Bracelets", slug: "charm-and-motif-bracelets", displayOrder: 6 },
      { name: "Beach wear Bracelets", slug: "beach-wear-bracelets", displayOrder: 7 },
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
