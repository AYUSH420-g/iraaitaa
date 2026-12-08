import { Category } from "../models/Category.model.js";
import { Subcategory } from "../models/Subcategory.model.js";
import { Product } from "../models/Product.model.js";
import { ProductImage } from "../models/ProductImage.model.js";
import {
  normalizeHeroImages,
  SiteSettings,
} from "../models/SiteSettings.model.js";
import { escapeRegex, isValidObjectId } from "../models/helpers.js";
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

function formatPublicProduct(product, images = []) {
  const cat = product.categoryId;
  const sub = product.subcategoryId;
  const formattedWeight =
    product.weight !== null && product.weight !== undefined
      ? `${Number(product.weight)} ${product.weightUnit || "g"}`
      : null;

  return {
    id: String(product._id),
    name: product.name,
    slug: product.slug,
    sku: product.sku,
    categoryId: cat?._id ? String(cat._id) : String(product.categoryId),
    subcategoryId: sub?._id ? String(sub._id) : String(product.subcategoryId),
    price: Number(product.price),
    originalPrice:
      product.originalPrice !== null && product.originalPrice !== undefined
        ? Number(product.originalPrice)
        : null,
    shortDescription: product.shortDescription,
    description: product.description,
    images: images.map((img) => ({
      id: String(img._id),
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
    stockQuantity:
      product.availability === "IN_STOCK" &&
      product.stockQuantity !== null &&
      product.stockQuantity !== undefined
        ? Number(product.stockQuantity)
        : null,
    isFeatured: product.isFeatured,
    isNewArrival: product.isNewArrival,
    isBestSeller: product.isBestSeller,
    isTopRated: Boolean(product.isTopRated),
    isTrending: Boolean(product.isTrending),
    isActive: product.isActive,
    seoTitle: product.seoTitle,
    metaDescription: product.metaDescription,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
    category: cat?._id
      ? { id: String(cat._id), name: cat.name, slug: cat.slug }
      : null,
    subcategory: sub?._id
      ? { id: String(sub._id), name: sub.name, slug: sub.slug }
      : null,
  };
}

export async function getPublicSiteSettings() {
  const settings = await SiteSettings.findOne({ key: "global" })
    .select("isSiteOnline maintenanceMessage heroImages updatedAt")
    .lean();

  return {
    isSiteOnline: settings ? settings.isSiteOnline : true,
    maintenanceMessage:
      settings?.maintenanceMessage ||
      "Our storefront is currently undergoing scheduled maintenance. Please check back shortly.",
    heroImages: normalizeHeroImages(settings?.heroImages),
    updatedAt: settings?.updatedAt || null,
  };
}

export async function getPublicCategories() {
  const [categories, subcategories] = await Promise.all([
    Category.find({ isActive: true }).sort({ displayOrder: 1, _id: 1 }).lean(),
    Subcategory.find({ isActive: true })
      .sort({ displayOrder: 1, _id: 1 })
      .lean(),
  ]);

  const subsByCat = new Map();
  for (const sub of subcategories) {
    const cid = String(sub.categoryId);
    if (!subsByCat.has(cid)) subsByCat.set(cid, []);
    subsByCat.get(cid).push({
      ...sub,
      id: String(sub._id),
      categoryId: cid,
      _id: undefined,
      __v: undefined,
    });
  }

  return categories.map((cat) => {
    const id = String(cat._id);
    return {
      ...cat,
      id,
      _id: undefined,
      __v: undefined,
      subcategories: subsByCat.get(id) || [],
    };
  });
}

export async function getPublicSubcategoriesByCategorySlug(categorySlug) {
  const category = await Category.findOne({
    slug: categorySlug,
    isActive: true,
  }).lean();
  if (!category) {
    throw new NotFoundError("Category not found");
  }

  const subs = await Subcategory.find({
    categoryId: category._id,
    isActive: true,
  })
    .sort({ displayOrder: 1, _id: 1 })
    .lean();

  return subs.map((sub) => ({
    ...sub,
    id: String(sub._id),
    categoryId: String(sub.categoryId),
    _id: undefined,
    __v: undefined,
  }));
}

export async function getPublicProducts(query = {}) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(500, Math.max(1, Number(query.limit) || 6));
  const skip = (page - 1) * limit;

  // Fetch active category & subcategory IDs to ensure inactive parents hide products
  const [activeCategories, activeSubcategories] = await Promise.all([
    Category.find({ isActive: true }).select("_id name slug").lean(),
    Subcategory.find({ isActive: true })
      .select("_id categoryId name slug")
      .lean(),
  ]);

  const activeCatIds = activeCategories.map((c) => c._id);
  const activeSubIds = activeSubcategories.map((s) => s._id);

  const filter = {
    isActive: true,
    deletedAt: null,
    categoryId: { $in: activeCatIds },
    subcategoryId: { $in: activeSubIds },
  };

  if (query.excludeId && isValidObjectId(String(query.excludeId))) {
    filter._id = { $ne: query.excludeId };
  }

  if (query.category) {
    const rawCat = String(query.category);
    const matchedCat = isValidObjectId(rawCat)
      ? activeCategories.find((c) => String(c._id) === rawCat)
      : activeCategories.find((c) => c.slug === rawCat);

    if (!matchedCat) {
      return {
        items: [],
        pagination: { page: 1, limit, total: 0, totalPages: 1, hasMore: false },
        facets: {
          metals: [],
          purities: [],
          availabilities: ["in_stock", "made_to_order", "out_of_stock"],
        },
      };
    }
    filter.categoryId = matchedCat._id;
  }

  if (query.subcategory) {
    const rawSub = String(query.subcategory);
    const matchedSub = isValidObjectId(rawSub)
      ? activeSubcategories.find((s) => String(s._id) === rawSub)
      : activeSubcategories.find((s) => s.slug === rawSub);

    if (!matchedSub) {
      return {
        items: [],
        pagination: { page: 1, limit, total: 0, totalPages: 1, hasMore: false },
        facets: {
          metals: [],
          purities: [],
          availabilities: ["in_stock", "made_to_order", "out_of_stock"],
        },
      };
    }
    filter.subcategoryId = matchedSub._id;
  }

  if (
    (query.minPrice !== undefined && query.minPrice !== "") ||
    (query.maxPrice !== undefined && query.maxPrice !== "")
  ) {
    filter.price = {};
    if (query.minPrice !== undefined && query.minPrice !== "") {
      filter.price.$gte = Number(query.minPrice);
    }
    if (query.maxPrice !== undefined && query.maxPrice !== "") {
      filter.price.$lte = Number(query.maxPrice);
    }
  }

  if (query.metal) {
    filter.metalType = String(query.metal);
  }
  if (query.purity) {
    filter.purity = String(query.purity);
  }
  if (query.availability) {
    const mapped =
      AVAILABILITY_FROM_FRONTEND[String(query.availability)] ||
      String(query.availability);
    if (["IN_STOCK", "MADE_TO_ORDER", "OUT_OF_STOCK"].includes(mapped)) {
      filter.availability = mapped;
    }
  }
  if (query.isFeatured === "true" || query.isFeatured === true) {
    filter.isFeatured = true;
  }
  if (query.isNewArrival === "true" || query.isNewArrival === true) {
    filter.isNewArrival = true;
  }
  if (query.isBestSeller === "true" || query.isBestSeller === true) {
    filter.isBestSeller = true;
  }
  if (query.isTopRated === "true" || query.isTopRated === true) {
    filter.isTopRated = true;
  }
  if (query.isTrending === "true" || query.isTrending === true) {
    filter.isTrending = true;
  }

  if (query.q && String(query.q).trim()) {
    const term = String(query.q).trim();
    const regex = new RegExp(escapeRegex(term), "i");
    const matchingCatIds = activeCategories
      .filter((c) => regex.test(c.name))
      .map((c) => c._id);
    const matchingSubIds = activeSubcategories
      .filter((s) => regex.test(s.name))
      .map((s) => s._id);

    const orClauses = [
      { name: regex },
      { sku: regex },
      { shortDescription: regex },
      { metalType: regex },
    ];
    if (matchingCatIds.length) {
      orClauses.push({ categoryId: { $in: matchingCatIds } });
    }
    if (matchingSubIds.length) {
      orClauses.push({ subcategoryId: { $in: matchingSubIds } });
    }
    filter.$or = orClauses;
  }

  let sortObj;
  switch (query.sort) {
    case "price_asc":
      sortObj = { price: 1, _id: 1 };
      break;
    case "price_desc":
      sortObj = { price: -1, _id: 1 };
      break;
    case "newest":
      sortObj = { createdAt: -1, _id: -1 };
      break;
    case "featured":
    default:
      sortObj = {
        isFeatured: -1,
        isBestSeller: -1,
        displayOrder: 1,
        createdAt: -1,
      };
      break;
  }

  const [total, products, activeFacetsRaw] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter)
      .sort(sortObj)
      .skip(skip)
      .limit(limit)
      .populate({ path: "categoryId", select: "name slug" })
      .populate({ path: "subcategoryId", select: "name slug" })
      .lean(),
    Product.find({
      isActive: true,
      deletedAt: null,
      categoryId: { $in: activeCatIds },
      subcategoryId: { $in: activeSubIds },
    })
      .select("metalType purity")
      .lean(),
  ]);

  const productIds = products.map((p) => p._id);
  const allImages = productIds.length
    ? await ProductImage.find({ productId: { $in: productIds } })
        .sort({ isPrimary: -1, displayOrder: 1 })
        .lean()
    : [];

  const imagesByProduct = new Map();
  for (const img of allImages) {
    const pid = String(img.productId);
    if (!imagesByProduct.has(pid)) imagesByProduct.set(pid, []);
    imagesByProduct.get(pid).push(img);
  }

  const metals = Array.from(
    new Set(activeFacetsRaw.map((p) => p.metalType).filter(Boolean))
  ).sort();
  const purities = Array.from(
    new Set(activeFacetsRaw.map((p) => p.purity).filter(Boolean))
  ).sort();

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    items: products.map((p) =>
      formatPublicProduct(p, imagesByProduct.get(String(p._id)) || [])
    ),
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
  const product = await Product.findOne({
    slug,
    isActive: true,
    deletedAt: null,
  })
    .populate({ path: "categoryId", select: "name slug isActive" })
    .populate({ path: "subcategoryId", select: "name slug isActive" })
    .lean();

  if (
    !product ||
    !product.categoryId?.isActive ||
    !product.subcategoryId?.isActive
  ) {
    throw new NotFoundError("Product not found");
  }

  const images = await ProductImage.find({ productId: product._id })
    .sort({ isPrimary: -1, displayOrder: 1, _id: 1 })
    .lean();

  return formatPublicProduct(product, images);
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
