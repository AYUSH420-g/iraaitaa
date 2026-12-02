import { prisma } from "../config/database.js";
import { slugify } from "../utils/slug.js";
import { recordAuditLog } from "../utils/audit.js";
import { safeRemoveLocalUpload } from "./upload.service.js";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "../utils/errors.js";

function serializeProduct(product) {
  return {
    ...product,
    price: Number(product.price),
    originalPrice:
      product.originalPrice !== null && product.originalPrice !== undefined
        ? Number(product.originalPrice)
        : null,
    weight:
      product.weight !== null && product.weight !== undefined
        ? Number(product.weight)
        : null,
  };
}

function normalizeImages(images = [], fallbackAlt = "") {
  if (!images.length) return [];
  const explicitPrimaryIndex = images.findIndex((img) => Boolean(img.isPrimary));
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
    prisma.category.findUnique({ where: { id: categoryId } }),
    prisma.subcategory.findUnique({ where: { id: subcategoryId } }),
  ]);

  if (!category) {
    throw new BadRequestError("Selected category does not exist.");
  }
  if (!subcategory) {
    throw new BadRequestError("Selected subcategory does not exist.");
  }
  if (subcategory.categoryId !== category.id) {
    throw new BadRequestError(
      "Selected subcategory does not belong to the selected category."
    );
  }
}

async function ensureUniqueSlugAndSku(slug, sku, excludeId = null) {
  const [slugMatch, skuMatch] = await Promise.all([
    prisma.product.findUnique({
      where: { slug },
      select: { id: true },
    }),
    prisma.product.findUnique({
      where: { sku },
      select: { id: true },
    }),
  ]);

  if (slugMatch && slugMatch.id !== excludeId) {
    throw new ConflictError("A product with this URL slug already exists.");
  }
  if (skuMatch && skuMatch.id !== excludeId) {
    throw new ConflictError("A product with this SKU already exists.");
  }
}

function resolveDefaultSeo(data) {
  const seoTitle = data.seoTitle || `${data.name} | Iraaitaa`;
  const sourceDesc = data.shortDescription || data.description || data.name;
  const metaDescription =
    data.metaDescription ||
    (sourceDesc.length > 160 ? `${sourceDesc.slice(0, 157)}...` : sourceDesc);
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
  const where = {
    deletedAt: null,
  };

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { sku: { contains: search } },
    ];
  }
  if (categoryId) {
    where.categoryId = categoryId;
  }
  if (subcategoryId) {
    where.subcategoryId = subcategoryId;
  }
  if (status === "active") {
    where.isActive = true;
  } else if (status === "inactive") {
    where.isActive = false;
  }

  const skip = (page - 1) * limit;

  const [total, items] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
      include: {
        category: { select: { id: true, name: true, slug: true } },
        subcategory: { select: { id: true, name: true, slug: true } },
        images: {
          orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }],
        },
      },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    items: items.map(serializeProduct),
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  };
}

export async function getAdminProductById(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new BadRequestError("Invalid product ID");
  }

  const product = await prisma.product.findFirst({
    where: { id: numericId, deletedAt: null },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      subcategory: { select: { id: true, name: true, slug: true } },
      images: {
        orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
      },
    },
  });

  if (!product) {
    throw new NotFoundError("Product not found");
  }

  return serializeProduct(product);
}

export async function createAdminProduct(data, adminId) {
  const resolvedSlug = data.slug ? slugify(data.slug) : slugify(data.name);
  if (!resolvedSlug) {
    throw new BadRequestError("Could not derive a valid URL slug from product name.");
  }

  const normalizedSku = data.sku.trim().toUpperCase();

  await validateCategoryAndSubcategory(data.categoryId, data.subcategoryId);
  await ensureUniqueSlugAndSku(resolvedSlug, normalizedSku);

  const { seoTitle, metaDescription } = resolveDefaultSeo(data);
  const images = normalizeImages(data.images, data.name);

  const created = await prisma.product.create({
    data: {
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
      isActive: data.isActive,
      isFeatured: data.isFeatured,
      isNewArrival: data.isNewArrival,
      isBestSeller: data.isBestSeller,
      displayOrder: data.displayOrder,
      seoTitle,
      metaDescription,
      images: images.length
        ? {
            create: images,
          }
        : undefined,
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      subcategory: { select: { id: true, name: true, slug: true } },
      images: { orderBy: [{ displayOrder: "asc" }] },
    },
  });

  await recordAuditLog({
    adminId,
    action: "PRODUCT_CREATED",
    entityType: "Product",
    entityId: created.id,
    details: { name: created.name, sku: created.sku, slug: created.slug },
  });

  return serializeProduct(created);
}

export async function updateAdminProduct(id, data, adminId) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new BadRequestError("Invalid product ID");
  }

  const existing = await prisma.product.findFirst({
    where: { id: numericId, deletedAt: null },
    include: { images: true },
  });

  if (!existing) {
    throw new NotFoundError("Product not found");
  }

  const resolvedSlug = data.slug ? slugify(data.slug) : slugify(data.name);
  if (!resolvedSlug) {
    throw new BadRequestError("Could not derive a valid URL slug.");
  }

  const normalizedSku = data.sku.trim().toUpperCase();

  await validateCategoryAndSubcategory(data.categoryId, data.subcategoryId);
  await ensureUniqueSlugAndSku(resolvedSlug, normalizedSku, numericId);

  const { seoTitle, metaDescription } = resolveDefaultSeo(data);
  const nextImages = normalizeImages(data.images, data.name);

  const nextImageUrls = new Set(nextImages.map((img) => img.imageUrl));
  const removedUrls = existing.images
    .map((img) => img.imageUrl)
    .filter((url) => !nextImageUrls.has(url));

  const updated = await prisma.$transaction(async (tx) => {
    await tx.productImage.deleteMany({
      where: { productId: numericId },
    });

    return tx.product.update({
      where: { id: numericId },
      data: {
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
        isActive: data.isActive,
        isFeatured: data.isFeatured,
        isNewArrival: data.isNewArrival,
        isBestSeller: data.isBestSeller,
        displayOrder: data.displayOrder,
        seoTitle,
        metaDescription,
        images: nextImages.length
          ? {
              create: nextImages,
            }
          : undefined,
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        subcategory: { select: { id: true, name: true, slug: true } },
        images: { orderBy: [{ displayOrder: "asc" }] },
      },
    });
  });

  for (const url of removedUrls) {
    await safeRemoveLocalUpload(url);
  }

  await recordAuditLog({
    adminId,
    action: "PRODUCT_UPDATED",
    entityType: "Product",
    entityId: updated.id,
    details: { name: updated.name, sku: updated.sku, slug: updated.slug },
  });

  return serializeProduct(updated);
}

export async function updateAdminProductStatus(id, isActive, adminId) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new BadRequestError("Invalid product ID");
  }

  const existing = await prisma.product.findFirst({
    where: { id: numericId, deletedAt: null },
  });

  if (!existing) {
    throw new NotFoundError("Product not found");
  }

  const updated = await prisma.product.update({
    where: { id: numericId },
    data: { isActive },
    select: { id: true, isActive: true, slug: true },
  });

  await recordAuditLog({
    adminId,
    action: isActive ? "PRODUCT_ACTIVATED" : "PRODUCT_DEACTIVATED",
    entityType: "Product",
    entityId: numericId,
  });

  return updated;
}

export async function softDeleteAdminProduct(id, adminId) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new BadRequestError("Invalid product ID");
  }

  const existing = await prisma.product.findFirst({
    where: { id: numericId, deletedAt: null },
  });

  if (!existing) {
    throw new NotFoundError("Product not found");
  }

  await prisma.product.update({
    where: { id: numericId },
    data: {
      deletedAt: new Date(),
      isActive: false,
    },
  });

  await recordAuditLog({
    adminId,
    action: "PRODUCT_SOFT_DELETED",
    entityType: "Product",
    entityId: numericId,
    details: { name: existing.name, sku: existing.sku },
  });

  return { deletedId: numericId, slug: existing.slug };
}
