export const ROUTES = {
  HOME: "/",
  PRODUCTS: "/products",
  PRODUCT_DETAIL: (slug) => `/products/${encodeURIComponent(slug)}`,
  COLLECTIONS: "/collections",
  CATEGORY: (categorySlug) => `/collections/${encodeURIComponent(categorySlug)}`,
  SUBCATEGORY: (categorySlug, subcategorySlug) =>
    `/collections/${encodeURIComponent(categorySlug)}/${encodeURIComponent(subcategorySlug)}`,
  SEARCH: "/search",
  ABOUT: "/about",
  EVENTS: "/events",
  CONTACT: "/contact",
  PRIVACY_POLICY: "/privacy-policy",
  TERMS: "/terms",
  MAINTENANCE: "/maintenance",
};

export const API_ENDPOINTS = {
  PRODUCTS: "/api/products",
  PRODUCT_BY_SLUG: (slug) => `/api/products/${encodeURIComponent(slug)}`,
  CATEGORIES: "/api/categories",
  CATEGORY_SUBCATEGORIES: (slug) =>
    `/api/categories/${encodeURIComponent(slug)}/subcategories`,
  SEARCH: "/api/search",
  EVENTS: "/api/events",
  SITE_SETTINGS: "/api/site-settings",
};
