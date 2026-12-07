import { siteConfig } from "@/config/site";
import { ROUTES } from "@/config/routes";
import { getNavigationCategories } from "@/services/categoryService";
import { getAllActiveProductsMeta } from "@/services/productService";

export default async function sitemap() {
  const baseUrl = siteConfig.urls.siteUrl;
  const [categories, products] = await Promise.all([
    getNavigationCategories(),
    getAllActiveProductsMeta(),
  ]);

  const staticRoutes = [
    ROUTES.HOME,
    ROUTES.PRODUCTS,
    ROUTES.COLLECTIONS,
    ROUTES.EVENTS,
    ROUTES.ABOUT,
    ROUTES.CONTACT,
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    changeFrequency: path === ROUTES.HOME ? "daily" : "weekly",
    priority: path === ROUTES.HOME ? 1.0 : 0.8,
  }));

  const categoryRoutes = [];
  for (const category of categories) {
    categoryRoutes.push({
      url: `${baseUrl}${ROUTES.CATEGORY(category.slug)}`,
      changeFrequency: "weekly",
      priority: 0.8,
    });
    for (const sub of category.subcategories || []) {
      categoryRoutes.push({
        url: `${baseUrl}${ROUTES.SUBCATEGORY(category.slug, sub.slug)}`,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  }

  const productRoutes = products.map((product) => ({
    url: `${baseUrl}${ROUTES.PRODUCT_DETAIL(product.slug)}`,
    lastModified: product.updatedAt,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
