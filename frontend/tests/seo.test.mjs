import test from "node:test";
import assert from "node:assert/strict";
import { siteConfig } from "../src/config/site.js";
import {
  buildCollectionPageSchema,
  buildPageMetadata,
  buildProductMetaDescription,
  buildProductSchema,
  buildProductSeoTitle,
  stripBrandSuffix,
  truncateMetaDescription,
} from "../src/utils/seo.js";

test("siteConfig.seo provides comprehensive jewellery keywords and metadata defaults", () => {
  assert.ok(Array.isArray(siteConfig.seo.keywords));
  assert.ok(siteConfig.seo.keywords.length >= 20);
  assert.ok(siteConfig.seo.keywords.includes("Iraaitaa"));
  assert.ok(siteConfig.seo.keywords.includes("anti-tarnish jewelry"));
  assert.ok(siteConfig.seo.keywords.includes("everyday luxury jewelry"));
  assert.ok(siteConfig.seo.defaultTitle.includes("Iraaitaa"));
  assert.ok(siteConfig.seo.defaultDescription.includes("anti-tarnish"));
  assert.ok(siteConfig.seo.defaultOgImage.startsWith("/images/"));
});

test("stripBrandSuffix prevents duplicate brand name in metadata titles", () => {
  assert.equal(
    stripBrandSuffix("Solitaire Accent Gold Herringbone Neckpiece | Iraaitaa"),
    "Solitaire Accent Gold Herringbone Neckpiece"
  );
  assert.equal(stripBrandSuffix("Earrings — Anti-Tarnish"), "Earrings — Anti-Tarnish");
});

test("truncateMetaDescription breaks cleanly on word boundaries", () => {
  const longText =
    "Elevate any neckline with the sculptural elegance of our Cascading Pebble Statement Necklace designed to catch the light with every movement and pair effortlessly.";
  const truncated = truncateMetaDescription(longText, 120);
  assert.ok(truncated.length <= 120);
  assert.ok(truncated.endsWith("..."));
  assert.ok(!truncated.includes("move..."));
});

test("buildPageMetadata avoids duplicate brand suffix and preserves image gallery", () => {
  const meta = buildPageMetadata({
    title: "Sculpted Petal Statement Necklace | Iraaitaa",
    description: "Shop anti-tarnish gold Sculpted Petal Statement Necklace at ₹390 from Iraaitaa.",
    canonical: "/products/sculpted-petal-statement-necklace",
    images: [
      { url: "/images/products/sculpted-petal-statement-necklace-1.jpg", alt: "Angle 1" },
      { url: "/images/products/sculpted-petal-statement-necklace-2.jpg", alt: "Angle 2" },
    ],
  });

  assert.equal(meta.title, "Sculpted Petal Statement Necklace");
  assert.equal(meta.openGraph.title, "Sculpted Petal Statement Necklace | Iraaitaa");
  assert.equal(meta.openGraph.images.length, 2);
  assert.equal(meta.twitter.images.length, 2);
});

test("buildProductSchema and buildCollectionPageSchema emit valid Schema.org structures", () => {
  const productSchema = buildProductSchema(
    {
      name: "11:11 Angel Number Heart Pendant Necklace",
      slug: "1111-angel-number-heart-pendant-necklace",
      sku: "IRA-NCK-MIN-001",
      price: 360,
      description: "Minimalist gold-toned 11:11 heart pendant necklace.",
      category: { name: "Neckpiece", slug: "neckpiece" },
      subcategory: { name: "Everyday and Office Minimal", slug: "everyday-and-office-minimal" },
      images: [{ url: "/images/products/1111-angel-number-heart-pendant-necklace-1.jpg" }],
    },
    "https://schema.org/InStock"
  );

  assert.equal(productSchema["@type"], "Product");
  assert.equal(productSchema.category, "Neckpiece > Everyday and Office Minimal");
  assert.equal(productSchema.offers.price, 360);
  assert.equal(productSchema.offers.priceCurrency, "INR");
  assert.equal(productSchema.offers.itemCondition, "https://schema.org/NewCondition");

  const collectionSchema = buildCollectionPageSchema({
    name: "Neckpiece Collection",
    description: "Anti-tarnish neckpieces",
    url: "/collections/neckpiece",
    products: [
      {
        name: "11:11 Angel Number Heart Pendant Necklace",
        slug: "1111-angel-number-heart-pendant-necklace",
        images: [{ url: "/images/products/1111-angel-number-heart-pendant-necklace-1.jpg" }],
      },
    ],
  });

  assert.equal(collectionSchema["@type"], "CollectionPage");
  assert.equal(collectionSchema.mainEntity["@type"], "ItemList");
  assert.equal(collectionSchema.mainEntity.numberOfItems, 1);
});

test("buildProductSeoTitle and buildProductMetaDescription optimize product metadata", () => {
  const title = buildProductSeoTitle({
    name: "Sculpted Petal Statement Necklace",
    category: { name: "Neckpiece" },
  });
  assert.equal(title, "Sculpted Petal Statement Necklace — Anti-Tarnish Neckpiece");

  const meta = buildProductMetaDescription({
    name: "Sculpted Petal Statement Necklace",
    price: 390,
    originalPrice: 550,
    description: "Elevate your everyday essentials with this sculptural gold-tone pendant necklace.",
  });
  assert.ok(meta.includes("₹390"));
  assert.ok(meta.includes("29% off"));
  assert.ok(meta.includes("Iraaitaa"));
  assert.ok(meta.length <= 158);
});

test("SEO config and product helpers stay accurate for anti-tarnish and Navratri products", () => {
  assert.ok(!siteConfig.seo.defaultDescription.includes("18K"));
  assert.ok(!siteConfig.seo.defaultDescription.includes("925"));
  assert.ok(!siteConfig.seo.defaultDescription.includes("bridal"));
  assert.ok(siteConfig.seo.keywords.includes("Navratri oxidised jewellery"));

  const navTitle = buildProductSeoTitle({
    name: "Mayura Swirl Oxidised Peacock Studs",
    category: { name: "Navratri", slug: "navratri" },
  });
  assert.equal(navTitle, "Mayura Swirl Oxidised Peacock Studs — Navratri Jewellery");

  const navDesc = buildProductMetaDescription({
    name: "Mayura Swirl Oxidised Peacock Studs",
    price: 200,
    originalPrice: 400,
    category: { name: "Navratri", slug: "navratri" },
    description: "Handcrafted peacock stud earrings.",
  });
  assert.ok(navDesc.includes("Handcrafted festive & ethnic jewellery"));
  assert.ok(!navDesc.includes("Anti-tarnish everyday luxury"));
});
