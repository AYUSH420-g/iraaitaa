import { siteConfig } from "@/config/site";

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
  const resolvedDescription = description || siteConfig.seo.defaultDescription;
  const resolvedImages =
    Array.isArray(images) && images.length > 0
      ? images.map((img) =>
          typeof img === "string"
            ? { url: toAbsoluteUrl(img), alt: siteConfig.brand.name }
            : { ...img, url: toAbsoluteUrl(img.url) }
        )
      : [
          {
            url: toAbsoluteUrl(siteConfig.seo.defaultOgImage),
            alt: `${siteConfig.brand.name} — ${siteConfig.brand.tagline}`,
          },
        ];

  const mergedKeywords = Array.from(
    new Set([...(keywords || []), ...siteConfig.seo.keywords])
  );

  const ogTitle =
    typeof title === "string"
      ? `${title} | ${siteConfig.brand.name}`
      : title?.absolute || siteConfig.seo.defaultTitle;

  return {
    ...(title ? { title } : {}),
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
