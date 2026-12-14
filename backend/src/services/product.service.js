import { Category } from "../models/Category.model.js";
import { Subcategory } from "../models/Subcategory.model.js";
import { Product } from "../models/Product.model.js";
import { ProductImage } from "../models/ProductImage.model.js";
import {
  normalizeTagList,
  SiteSettings,
} from "../models/SiteSettings.model.js";
import { escapeRegex, isValidObjectId } from "../models/helpers.js";
import { slugify } from "../utils/slug.js";
import { recordAuditLog } from "../utils/audit.js";
import { safeRemoveLocalUpload } from "./upload.service.js";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "../utils/errors.js";

function serializeProduct(product, images = []) {
  const cat = product.categoryId;
  const sub = product.subcategoryId;

  return {
    id: String(product._id),
    categoryId: cat?._id ? String(cat._id) : String(product.categoryId),
    subcategoryId: sub?._id ? String(sub._id) : String(product.subcategoryId),
    name: product.name,
    slug: product.slug,
    sku: product.sku,
    price: Number(product.price),
    originalPrice:
      product.originalPrice !== null && product.originalPrice !== undefined
        ? Number(product.originalPrice)
        : null,
    shortDescription: product.shortDescription ?? null,
    description: product.description,
    metalType: product.metalType ?? null,
    purity: product.purity ?? null,
    weight:
      product.weight !== null && product.weight !== undefined
        ? Number(product.weight)
        : null,
    weightUnit: product.weightUnit || "g",
    size: product.size ?? null,
    gemstone: product.gemstone ?? null,
    careInstructions: product.careInstructions ?? null,
    availability: product.availability,
    stockQuantity:
      product.availability === "IN_STOCK" &&
      product.stockQuantity !== null &&
      product.stockQuantity !== undefined
        ? Number(product.stockQuantity)
        : null,
    isActive: product.isActive,
    isFeatured: product.isFeatured,
    isNewArrival: product.isNewArrival,
    isBestSeller: product.isBestSeller,
    isTopRated: Boolean(product.isTopRated),
    isTrending: Boolean(product.isTrending),
    customTags: normalizeTagList(product.customTags),
    displayOrder: product.displayOrder,
    seoTitle: product.seoTitle ?? null,
    metaDescription: product.metaDescription ?? null,
    deletedAt: product.deletedAt ?? null,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
    category: cat?._id
      ? { id: String(cat._id), name: cat.name, slug: cat.slug }
      : null,
    subcategory: sub?._id
      ? { id: String(sub._id), name: sub.name, slug: sub.slug }
      : null,
    images: images.map((img) => ({
      id: String(img._id),
      productId: String(img.productId),
      imageUrl: img.imageUrl,
      altText: img.altText ?? null,
      displayOrder: img.displayOrder,
      isPrimary: img.isPrimary,
      createdAt: img.createdAt,
    })),
  };
}

function normalizeImages(images = [], fallbackAlt = "") {
  if (!images.length) return [];
  const explicitPrimaryIndex = images.findIndex((img) =>
    Boolean(img.isPrimary)
  );
  const primaryIndex = explicitPrimaryIndex >= 0 ? explicitPrimaryIndex : 0;

  return images.map((img, idx) => ({
    imageUrl: img.imageUrl,
    altText: img.altText || fallbackAlt || null,
    displayOrder: typeof img.displayOrder === "number" ? img.displayOrder : idx,
    isPrimary: idx === primaryIndex,
  }));
}

async function validateCategoryAndSubcategory(categoryId, subcategoryId) {
  const [category, subcategory] = await Promise.all([
    Category.findById(categoryId),
    Subcategory.findById(subcategoryId),
  ]);

  if (!category) {
    throw new BadRequestError("Selected category does not exist.");
  }
  if (!subcategory) {
    throw new BadRequestError("Selected subcategory does not exist.");
  }
  if (String(subcategory.categoryId) !== String(category._id)) {
    throw new BadRequestError(
      "Selected subcategory does not belong to the selected category."
    );
  }
}

async function ensureUniqueSlugAndSku(slug, sku, excludeId = null) {
  const [slugMatch, skuMatch] = await Promise.all([
    Product.findOne({ slug }).select("_id"),
    Product.findOne({ sku }).select("_id"),
  ]);

  if (slugMatch && String(slugMatch._id) !== excludeId) {
    throw new ConflictError("A product with this URL slug already exists.");
  }
  if (skuMatch && String(skuMatch._id) !== excludeId) {
    throw new ConflictError("A product with this SKU already exists.");
  }
}

function truncateAtWordBoundary(text, maxLength = 158) {
  const normalized = String(text || "").replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  const slice = normalized.slice(0, maxLength - 3);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > Math.floor(maxLength * 0.6) ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[,:;.\-–—]+$/, "")}...`;
}

function resolveDefaultSeo(data) {
  const defaultTitle =
    `${data.name} — Anti-Tarnish Jewellery | Iraaitaa`.length <= 70
      ? `${data.name} — Anti-Tarnish Jewellery | Iraaitaa`
      : `${data.name} | Iraaitaa`;
  const seoTitle = data.seoTitle || defaultTitle;
  const sourceDesc = data.shortDescription || data.description || data.name;
  const metaDescription =
    data.metaDescription || truncateAtWordBoundary(sourceDesc, 158);
  return { seoTitle, metaDescription };
}

export async function listAdminProducts({
  search = "",
  categoryId,
  subcategoryId,
  status = "all",
  page = 1,
  limit = 10,
}) {
  const filter = { deletedAt: null };

  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: regex }, { sku: regex }];
  }
  if (categoryId) {
    filter.categoryId = categoryId;
  }
  if (subcategoryId) {
    filter.subcategoryId = subcategoryId;
  }
  if (status === "active") {
    filter.isActive = true;
  } else if (status === "inactive") {
    filter.isActive = false;
  }

  const skip = (page - 1) * limit;

  const [total, products] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter)
      .sort({ displayOrder: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({ path: "categoryId", select: "name slug" })
      .populate({ path: "subcategoryId", select: "name slug" })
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

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    items: products.map((p) =>
      serializeProduct(p, imagesByProduct.get(String(p._id)) || [])
    ),
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  };
}

export async function getAdminProductById(id) {
  if (!isValidObjectId(String(id))) {
    throw new BadRequestError("Invalid product ID");
  }

  const product = await Product.findOne({ _id: id, deletedAt: null })
    .populate({ path: "categoryId", select: "name slug" })
    .populate({ path: "subcategoryId", select: "name slug" })
    .lean();

  if (!product) {
    throw new NotFoundError("Product not found");
  }

  const images = await ProductImage.find({ productId: product._id })
    .sort({ displayOrder: 1, _id: 1 })
    .lean();

  return serializeProduct(product, images);
}

async function syncCustomProductTags(tags, adminId) {
  if (!tags?.length) return;
  const existing = await SiteSettings.findOne({ key: "global" }).lean();
  const merged = normalizeTagList([
    ...(existing?.customProductTags || []),
    ...tags,
  ]);
  await SiteSettings.findOneAndUpdate(
    { key: "global" },
    { $set: { customProductTags: merged, updatedBy: adminId } },
    { upsert: true, setDefaultsOnInsert: true }
  );
}

export async function createAdminProduct(data, adminId) {
  const resolvedSlug = data.slug ? slugify(data.slug) : slugify(data.name);
  if (!resolvedSlug) {
    throw new BadRequestError(
      "Could not derive a valid URL slug from product name."
    );
  }

  const normalizedSku = data.sku.trim().toUpperCase();

  await validateCategoryAndSubcategory(data.categoryId, data.subcategoryId);
  await ensureUniqueSlugAndSku(resolvedSlug, normalizedSku);

  const { seoTitle, metaDescription } = resolveDefaultSeo(data);
  const images = normalizeImages(data.images, data.name);
  const customTags = normalizeTagList(data.customTags);

  const created = await Product.create({
    categoryId: data.categoryId,
    subcategoryId: data.subcategoryId,
    name: data.name,
    slug: resolvedSlug,
    sku: normalizedSku,
    price: data.price,
    originalPrice: data.originalPrice ?? null,
    shortDescription: data.shortDescription ?? null,
    description: data.description,
    metalType: data.metalType ?? null,
    purity: data.purity ?? null,
    weight: data.weight ?? null,
    weightUnit: data.weightUnit || "g",
    size: data.size ?? null,
    gemstone: data.gemstone ?? null,
    careInstructions: data.careInstructions ?? null,
    availability: data.availability,
    stockQuantity:
      data.availability === "IN_STOCK" ? data.stockQuantity ?? null : null,
    isActive: data.isActive,
    isFeatured: data.isFeatured,
    isNewArrival: data.isNewArrival,
    isBestSeller: data.isBestSeller,
    isTopRated: Boolean(data.isTopRated),
    isTrending: Boolean(data.isTrending),
    customTags,
    displayOrder: data.displayOrder,
    seoTitle,
    metaDescription,
  });

  if (images.length) {
    await ProductImage.insertMany(
      images.map((img) => ({ ...img, productId: created._id }))
    );
  }

  await syncCustomProductTags(customTags, adminId);

  await recordAuditLog({
    adminId,
    action: "PRODUCT_CREATED",
    entityType: "Product",
    entityId: String(created._id),
    details: { name: created.name, sku: created.sku, slug: created.slug },
  });

  return getAdminProductById(String(created._id));
}

export async function updateAdminProduct(id, data, adminId) {
  if (!isValidObjectId(String(id))) {
    throw new BadRequestError("Invalid product ID");
  }

  const existing = await Product.findOne({ _id: id, deletedAt: null });
  if (!existing) {
    throw new NotFoundError("Product not found");
  }

  const resolvedSlug = data.slug ? slugify(data.slug) : slugify(data.name);
  if (!resolvedSlug) {
    throw new BadRequestError("Could not derive a valid URL slug.");
  }

  const normalizedSku = data.sku.trim().toUpperCase();

  await validateCategoryAndSubcategory(data.categoryId, data.subcategoryId);
  await ensureUniqueSlugAndSku(resolvedSlug, normalizedSku, String(id));

  const { seoTitle, metaDescription } = resolveDefaultSeo(data);
  const nextImages = normalizeImages(data.images, data.name);
  const customTags = normalizeTagList(data.customTags);

  const oldImages = await ProductImage.find({ productId: id }).lean();
  const nextImageUrls = new Set(nextImages.map((img) => img.imageUrl));
  const removedUrls = oldImages
    .map((img) => img.imageUrl)
    .filter((url) => !nextImageUrls.has(url));

  existing.categoryId = data.categoryId;
  existing.subcategoryId = data.subcategoryId;
  existing.name = data.name;
  existing.slug = resolvedSlug;
  existing.sku = normalizedSku;
  existing.price = data.price;
  existing.originalPrice = data.originalPrice ?? null;
  existing.shortDescription = data.shortDescription ?? null;
  existing.description = data.description;
  existing.metalType = data.metalType ?? null;
  existing.purity = data.purity ?? null;
  existing.weight = data.weight ?? null;
  existing.weightUnit = data.weightUnit || "g";
  existing.size = data.size ?? null;
  existing.gemstone = data.gemstone ?? null;
  existing.careInstructions = data.careInstructions ?? null;
  existing.availability = data.availability;
  existing.stockQuantity =
    data.availability === "IN_STOCK" ? data.stockQuantity ?? null : null;
  existing.isActive = data.isActive;
  existing.isFeatured = data.isFeatured;
  existing.isNewArrival = data.isNewArrival;
  existing.isBestSeller = data.isBestSeller;
  existing.isTopRated = Boolean(data.isTopRated);
  existing.isTrending = Boolean(data.isTrending);
  existing.customTags = customTags;
  existing.displayOrder = data.displayOrder;
  existing.seoTitle = seoTitle;
  existing.metaDescription = metaDescription;

  await existing.save();
  await syncCustomProductTags(customTags, adminId);

  await ProductImage.deleteMany({ productId: id });
  if (nextImages.length) {
    await ProductImage.insertMany(
      nextImages.map((img) => ({ ...img, productId: id }))
    );
  }

  for (const url of removedUrls) {
    const stillUsed = await ProductImage.exists({ imageUrl: url });
    if (!stillUsed) {
      await safeRemoveLocalUpload(url);
    }
  }

  await recordAuditLog({
    adminId,
    action: "PRODUCT_UPDATED",
    entityType: "Product",
    entityId: String(id),
    details: { name: existing.name, sku: existing.sku, slug: existing.slug },
  });

  return getAdminProductById(String(id));
}

export async function updateAdminProductStatus(id, isActive, adminId) {
  if (!isValidObjectId(String(id))) {
    throw new BadRequestError("Invalid product ID");
  }

  const existing = await Product.findOne({ _id: id, deletedAt: null });
  if (!existing) {
    throw new NotFoundError("Product not found");
  }

  existing.isActive = isActive;
  await existing.save();

  await recordAuditLog({
    adminId,
    action: isActive ? "PRODUCT_ACTIVATED" : "PRODUCT_DEACTIVATED",
    entityType: "Product",
    entityId: String(id),
  });

  return {
    id: String(existing._id),
    isActive: existing.isActive,
    slug: existing.slug,
  };
}

export async function softDeleteAdminProduct(id, adminId) {
  if (!isValidObjectId(String(id))) {
    throw new BadRequestError("Invalid product ID");
  }

  const existing = await Product.findOne({ _id: id, deletedAt: null });
  if (!existing) {
    throw new NotFoundError("Product not found");
  }

  existing.deletedAt = new Date();
  existing.isActive = false;
  await existing.save();

  await recordAuditLog({
    adminId,
    action: "PRODUCT_SOFT_DELETED",
    entityType: "Product",
    entityId: String(id),
    details: { name: existing.name, sku: existing.sku },
  });

  return { deletedId: String(id), slug: existing.slug };
}
