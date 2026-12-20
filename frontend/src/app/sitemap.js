import { siteConfig } from "@/config/site";
import { ROUTES } from "@/config/routes";
import { getNavigationCategories } from "@/services/categoryService";
import { getAllActiveProductsMeta } from "@/services/productService";
import { getSiteSettings } from "@/services/siteService";
import { getPastEventsSafe } from "@/services/eventService";
import { toAbsoluteUrl } from "@/utils/seo";

export default async function sitemap() {
  const baseUrl = siteConfig.urls.siteUrl;
  const now = new Date();

  const [categories, products, siteSettings, pastEvents] = await Promise.all([
    getNavigationCategories(),
    getAllActiveProductsMeta(),
    getSiteSettings(),
    getPastEventsSafe(),
  ]);

  const heroImageUrls = (siteSettings?.heroImages || [])
    .map((img) => img?.imageUrl)
    .filter(Boolean)
    .map((url) => toAbsoluteUrl(url));

  const pastEventImageUrls = (pastEvents || [])
    .flatMap((item) => item?.images || [])
    .map((img) => img?.imageUrl)
    .filter(Boolean)
    .map((url) => toAbsoluteUrl(url));

  const staticRouteSpecs = [
    {
      path: ROUTES.HOME,
      changeFrequency: "daily",
      priority: 1.0,
      images: heroImageUrls.length ? heroImageUrls : undefined,
    },
    { path: ROUTES.PRODUCTS, changeFrequency: "daily", priority: 0.95 },
    { path: ROUTES.COLLECTIONS, changeFrequency: "weekly", priority: 0.9 },
    { path: ROUTES.EVENTS, changeFrequency: "daily", priority: 0.8 },
    {
      path: ROUTES.PAST_EVENTS,
      changeFrequency: "weekly",
      priority: 0.75,
      images: pastEventImageUrls.length ? pastEventImageUrls : undefined,
    },
    { path: ROUTES.ANTI_TARNISH, changeFrequency: "monthly", priority: 0.8 },
    {
      path: ROUTES.ABOUT,
      changeFrequency: "monthly",
      priority: 0.75,
      images: [
        toAbsoluteUrl("/images/founder-mikita-patel.jpg"),
        toAbsoluteUrl("/images/founder-virali-shah.jpg"),
      ],
    },
    { path: ROUTES.CONTACT, changeFrequency: "monthly", priority: 0.7 },
    { path: ROUTES.PRIVACY_POLICY, changeFrequency: "yearly", priority: 0.3 },
    { path: ROUTES.TERMS, changeFrequency: "yearly", priority: 0.3 },
  ];

  const staticRoutes = staticRouteSpecs.map((entry) => ({
    url: `${baseUrl}${entry.path}`,
    lastModified: now,
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
    ...(entry.images ? { images: entry.images } : {}),
  }));

  const categoryRoutes = [];
  for (const category of categories) {
    categoryRoutes.push({
      url: `${baseUrl}${ROUTES.CATEGORY(category.slug)}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
      ...(category.image ? { images: [toAbsoluteUrl(category.image)] } : {}),
    });

    for (const sub of category.subcategories || []) {
      categoryRoutes.push({
        url: `${baseUrl}${ROUTES.SUBCATEGORY(category.slug, sub.slug)}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.75,
      });
    }
  }

  const productRoutes = products.map((product) => {
    const imageUrls = (product.images || [])
      .map((img) => (typeof img === "string" ? img : img?.url))
      .filter(Boolean)
      .map((url) => toAbsoluteUrl(url));

    return {
      url: `${baseUrl}${ROUTES.PRODUCT_DETAIL(product.slug)}`,
      lastModified: product.updatedAt ? new Date(product.updatedAt) : now,
      changeFrequency: "weekly",
      priority: 0.9,
      ...(imageUrls.length ? { images: imageUrls } : {}),
    };
  });

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
