import { siteConfig } from "../config/site.js";
import { ROUTES } from "../config/routes.js";
import { isAntiTarnishProduct } from "../data/antiTarnish.js";

/**
 * Resolves a relative path or external URL into an absolute URL against siteConfig.urls.siteUrl.
 */
export function toAbsoluteUrl(pathOrUrl) {
  if (!pathOrUrl || typeof pathOrUrl !== "string") {
    return siteConfig.urls.siteUrl;
  }
  const trimmed = pathOrUrl.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  const normalized = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${siteConfig.urls.siteUrl}${normalized}`;
}

/**
 * Strips a trailing "| BrandName" suffix so Next.js title.template never duplicates the brand name.
 */
export function stripBrandSuffix(title) {
  if (!title || typeof title !== "string") return title;
  const escapedBrand = siteConfig.brand.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return title.replace(new RegExp(`\\s*[|\\-–—]\\s*${escapedBrand}$`, "i"), "").trim();
}

/**
 * Truncates meta descriptions cleanly at a word boundary without mid-word breaks.
 */
export function truncateMetaDescription(text, maxLength = 160) {
  if (!text || typeof text !== "string") return "";
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  const slice = normalized.slice(0, maxLength - 3);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > Math.floor(maxLength * 0.6) ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[,:;.\-–—]+$/, "")}...`;
}

/**
 * Builds consistent Next.js page metadata with canonical URL, keywords, OpenGraph, and Twitter cards.
 */
export function buildPageMetadata({
  title,
  description,
  canonical,
  keywords = [],
  images,
  robots,
} = {}) {
  const normalizedTitle = typeof title === "string" ? stripBrandSuffix(title) : title;
  const resolvedDescription = truncateMetaDescription(
    description || siteConfig.seo.defaultDescription,
    160
  );
  const resolvedImages =
    Array.isArray(images) && images.length > 0
      ? images
          .map((img) =>
            typeof img === "string"
              ? { url: toAbsoluteUrl(img), alt: siteConfig.brand.name }
              : img?.url
              ? { ...img, url: toAbsoluteUrl(img.url) }
              : null
          )
          .filter(Boolean)
      : [
          {
            url: toAbsoluteUrl(siteConfig.seo.defaultOgImage),
            alt: `${siteConfig.brand.name} — ${siteConfig.brand.tagline}`,
          },
        ];

  const mergedKeywords = Array.from(
    new Set([
      ...(keywords || []).map((k) => (typeof k === "string" ? k.trim() : "")).filter(Boolean),
      ...siteConfig.seo.keywords,
    ])
  );

  const ogTitle =
    typeof normalizedTitle === "string"
      ? `${normalizedTitle} | ${siteConfig.brand.name}`
      : normalizedTitle?.absolute || siteConfig.seo.defaultTitle;

  return {
    ...(normalizedTitle ? { title: normalizedTitle } : {}),
    description: resolvedDescription,
    keywords: mergedKeywords,
    ...(canonical ? { alternates: { canonical } } : {}),
    ...(robots ? { robots } : {}),
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: siteConfig.brand.name,
      title: ogTitle,
      description: resolvedDescription,
      ...(canonical ? { url: toAbsoluteUrl(canonical) } : {}),
      images: resolvedImages,
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: resolvedDescription,
      images: resolvedImages.map((img) => img.url),
    },
  };
}

/**
 * Builds a Schema.org BreadcrumbList payload.
 */
export function buildBreadcrumbSchema(items = []) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: siteConfig.urls.siteUrl,
      },
      ...items.map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 2,
        name: item.label,
        ...(item.href ? { item: toAbsoluteUrl(item.href) } : {}),
      })),
    ],
  };
}

/**
 * Builds a Schema.org CollectionPage + ItemList payload for catalog and category pages.
 */
export function buildCollectionPageSchema({
  name,
  description,
  url,
  products = [],
}) {
  const pageUrl = toAbsoluteUrl(url);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url: pageUrl,
    isPartOf: {
      "@type": "WebSite",
      name: siteConfig.brand.name,
      url: siteConfig.urls.siteUrl,
    },
    ...(products.length
      ? {
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: products.length,
            itemListElement: products.map((product, index) => ({
              "@type": "ListItem",
              position: index + 1,
              url: toAbsoluteUrl(ROUTES.PRODUCT_DETAIL(product.slug)),
              name: product.name,
              ...(product.images?.[0]?.url
                ? { image: toAbsoluteUrl(product.images[0].url) }
                : {}),
            })),
          },
        }
      : {}),
  };
}

/**
 * Builds a search-optimized title for a product page without exceeding SERP display limits.
 */
export function buildProductSeoTitle(product) {
  if (!product?.name) return "Fine Jewellery";
  if (product.seoTitle) return stripBrandSuffix(product.seoTitle);

  const name = product.name.trim();
  const categoryName = product.category?.name?.trim();
  const antiTarnish = isAntiTarnishProduct(product);

  if (categoryName && name.length <= 40) {
    return antiTarnish
      ? `${name} — Anti-Tarnish ${categoryName}`
      : `${name} — ${categoryName} Jewellery`;
  }
  if (name.length <= 60) {
    return name;
  }
  return truncateMetaDescription(name, 60).replace(/\.\.\.$/, "").trim();
}

/**
 * Builds a conversion- and search-focused meta description (<= 158 chars) with price & discount.
 */
export function buildProductMetaDescription(product) {
  if (!product) return siteConfig.seo.defaultDescription;
  if (product.metaDescription) {
    return truncateMetaDescription(product.metaDescription, 158);
  }

  const price =
    typeof product.price === "number" && Number.isFinite(product.price)
      ? `₹${product.price.toLocaleString("en-IN")}`
      : "";
  const hasDiscount =
    typeof product.originalPrice === "number" &&
    product.originalPrice > product.price &&
    product.price > 0;
  const discountPct = hasDiscount
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const pricePart = price
    ? discountPct > 0
      ? ` at ${price} (${discountPct}% off)`
      : ` at ${price}`
    : "";

  const tagline = isAntiTarnishProduct(product)
    ? "Anti-tarnish everyday luxury"
    : "Handcrafted festive & ethnic jewellery";
  const lead = `Buy ${product.name}${pricePart} at ${siteConfig.brand.name}. ${tagline} — ${product.description || ""}`;
  return truncateMetaDescription(lead, 158);
}

/**
 * Builds a rich Schema.org Product payload for product detail pages.
 */
export function buildProductSchema(product, availabilitySchema) {
  const productUrl = toAbsoluteUrl(ROUTES.PRODUCT_DETAIL(product.slug));
  const categoryLabel = product.category?.name
    ? product.subcategory?.name
      ? `${product.category.name} > ${product.subcategory.name}`
      : product.category.name
    : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${productUrl}#product`,
    url: productUrl,
    name: product.name,
    sku: product.sku,
    mpn: product.sku,
    description: product.description,
    ...(categoryLabel ? { category: categoryLabel } : {}),
    ...(product.metalType ? { material: product.metalType } : {}),
    image: (product.images || [])
      .map((img) => toAbsoluteUrl(typeof img === "string" ? img : img?.url))
      .filter(Boolean),
    brand: {
      "@type": "Brand",
      name: siteConfig.brand.name,
    },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: siteConfig.currency.code,
      price: product.price,
      priceValidUntil: "2027-12-31",
      itemCondition: "https://schema.org/NewCondition",
      availability: availabilitySchema,
      seller: {
        "@type": "Organization",
        name: siteConfig.brand.name,
        url: siteConfig.urls.siteUrl,
      },
    },
  };
}
