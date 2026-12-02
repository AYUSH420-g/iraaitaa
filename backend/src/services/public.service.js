import { prisma } from "../config/database.js";
import { NotFoundError } from "../utils/errors.js";

const AVAILABILITY_TO_FRONTEND = {
  IN_STOCK: "in_stock",
  MADE_TO_ORDER: "made_to_order",
  OUT_OF_STOCK: "out_of_stock",
};

const AVAILABILITY_FROM_FRONTEND = {
  in_stock: "IN_STOCK",
  made_to_order: "MADE_TO_ORDER",
  out_of_stock: "OUT_OF_STOCK",
};

function formatPublicProduct(product) {
  const formattedWeight =
    product.weight !== null && product.weight !== undefined
      ? `${Number(product.weight)} ${product.weightUnit || "g"}`
      : null;

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    sku: product.sku,
    categoryId: product.categoryId,
    subcategoryId: product.subcategoryId,
    price: Number(product.price),
    originalPrice:
      product.originalPrice !== null && product.originalPrice !== undefined
        ? Number(product.originalPrice)
        : null,
    shortDescription: product.shortDescription,
    description: product.description,
    images: (product.images || []).map((img) => ({
      id: img.id,
      url: img.imageUrl,
      alt: img.altText || product.name,
      isPrimary: img.isPrimary,
    })),
    metalType: product.metalType,
    purity: product.purity,
    weight: formattedWeight,
    size: product.size,
    gemstone: product.gemstone,
    careInstructions: product.careInstructions,
    availability:
      AVAILABILITY_TO_FRONTEND[product.availability] || "in_stock",
    isFeatured: product.isFeatured,
    isNewArrival: product.isNewArrival,
    isBestSeller: product.isBestSeller,
    isActive: product.isActive,
    seoTitle: product.seoTitle,
    metaDescription: product.metaDescription,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
    category: product.category
      ? {
          id: product.category.id,
          name: product.category.name,
          slug: product.category.slug,
        }
      : null,
    subcategory: product.subcategory
      ? {
          id: product.subcategory.id,
          name: product.subcategory.name,
          slug: product.subcategory.slug,
        }
      : null,
  };
}

export async function getPublicSiteSettings() {
  const settings = await prisma.siteSettings.findUnique({
    where: { id: 1 },
    select: {
      isSiteOnline: true,
      maintenanceMessage: true,
      updatedAt: true,
    },
  });

  return {
    isSiteOnline: settings ? settings.isSiteOnline : true,
    maintenanceMessage:
      settings?.maintenanceMessage ||
      "Our storefront is currently undergoing scheduled maintenance. Please check back shortly.",
    updatedAt: settings?.updatedAt || null,
  };
}

export async function getPublicCategories() {
  return prisma.category.findMany({
    where: { isActive: true },
    orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
    include: {
      subcategories: {
        where: { isActive: true },
        orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
      },
    },
  });
}

export async function getPublicSubcategoriesByCategorySlug(categorySlug) {
  const category = await prisma.category.findFirst({
    where: { slug: categorySlug, isActive: true },
  });
  if (!category) {
    throw new NotFoundError("Category not found");
  }

  return prisma.subcategory.findMany({
    where: { categoryId: category.id, isActive: true },
    orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
  });
}

export async function getPublicProducts(query = {}) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(500, Math.max(1, Number(query.limit) || 12));
  const skip = (page - 1) * limit;

  const where = {
    isActive: true,
    deletedAt: null,
    category: { isActive: true },
    subcategory: { isActive: true },
  };

  if (query.excludeId) {
    where.id = { not: Number(query.excludeId) };
  }

  if (query.category) {
    const rawCat = String(query.category);
    where.category = /^\d+$/.test(rawCat)
      ? { isActive: true, id: Number(rawCat) }
      : { isActive: true, slug: rawCat };
  }
  if (query.subcategory) {
    const rawSub = String(query.subcategory);
    where.subcategory = /^\d+$/.test(rawSub)
      ? { isActive: true, id: Number(rawSub) }
      : { isActive: true, slug: rawSub };
  }
  if (query.minPrice || query.maxPrice) {
    where.price = {};
    if (query.minPrice !== undefined && query.minPrice !== "") {
      where.price.gte = Number(query.minPrice);
    }
    if (query.maxPrice !== undefined && query.maxPrice !== "") {
      where.price.lte = Number(query.maxPrice);
    }
  }
  if (query.metal) {
    where.metalType = String(query.metal);
  }
  if (query.purity) {
    where.purity = String(query.purity);
  }
  if (query.availability) {
    const mapped =
      AVAILABILITY_FROM_FRONTEND[String(query.availability)] ||
      String(query.availability);
    if (["IN_STOCK", "MADE_TO_ORDER", "OUT_OF_STOCK"].includes(mapped)) {
      where.availability = mapped;
    }
  }
  if (query.isFeatured === "true" || query.isFeatured === true) {
    where.isFeatured = true;
  }
  if (query.isNewArrival === "true" || query.isNewArrival === true) {
    where.isNewArrival = true;
  }
  if (query.isBestSeller === "true" || query.isBestSeller === true) {
    where.isBestSeller = true;
  }
  if (query.q && String(query.q).trim()) {
    const term = String(query.q).trim();
    where.OR = [
      { name: { contains: term } },
      { sku: { contains: term } },
      { shortDescription: { contains: term } },
      { metalType: { contains: term } },
      { category: { name: { contains: term } } },
      { subcategory: { name: { contains: term } } },
    ];
  }

  let orderBy;
  switch (query.sort) {
    case "price_asc":
      orderBy = [{ price: "asc" }, { id: "asc" }];
      break;
    case "price_desc":
      orderBy = [{ price: "desc" }, { id: "asc" }];
      break;
    case "newest":
      orderBy = [{ createdAt: "desc" }, { id: "desc" }];
      break;
    case "featured":
    default:
      orderBy = [
        { isFeatured: "desc" },
        { isBestSeller: "desc" },
        { displayOrder: "asc" },
        { createdAt: "desc" },
      ];
      break;
  }

  const [total, items, activeFacetsRaw] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        subcategory: { select: { id: true, name: true, slug: true } },
        images: {
          orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }],
        },
      },
    }),
    prisma.product.findMany({
      where: {
        isActive: true,
        deletedAt: null,
        category: { isActive: true },
        subcategory: { isActive: true },
      },
      select: { metalType: true, purity: true },
    }),
  ]);

  const metals = Array.from(
    new Set(activeFacetsRaw.map((p) => p.metalType).filter(Boolean))
  ).sort();
  const purities = Array.from(
    new Set(activeFacetsRaw.map((p) => p.purity).filter(Boolean))
  ).sort();

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    items: items.map(formatPublicProduct),
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasMore: page < totalPages,
    },
    facets: {
      metals,
      purities,
      availabilities: ["in_stock", "made_to_order", "out_of_stock"],
    },
  };
}

export async function getPublicProductBySlug(slug) {
  const product = await prisma.product.findFirst({
    where: {
      slug,
      isActive: true,
      deletedAt: null,
      category: { isActive: true },
      subcategory: { isActive: true },
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      subcategory: { select: { id: true, name: true, slug: true } },
      images: {
        orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }, { id: "asc" }],
      },
    },
  });

  if (!product) {
    throw new NotFoundError("Product not found");
  }

  return formatPublicProduct(product);
}

export async function searchPublicProducts({ q, limit = 6 }) {
  const trimmed = typeof q === "string" ? q.trim() : "";
  if (!trimmed) {
    return { items: [], total: 0, query: "" };
  }

  const res = await getPublicProducts({ q: trimmed, limit, page: 1 });
  return {
    items: res.items,
    total: res.pagination.total,
    query: trimmed,
  };
}
