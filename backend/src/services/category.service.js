import { prisma } from "../config/database.js";
import { slugify } from "../utils/slug.js";
import { recordAuditLog } from "../utils/audit.js";
import { safeRemoveLocalUpload } from "./upload.service.js";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "../utils/errors.js";

function parsePositiveId(id, label = "ID") {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new BadRequestError(`Invalid ${label}`);
  }
  return numericId;
}

// ==================== CATEGORIES ====================

export async function listAdminCategories() {
  return prisma.category.findMany({
    orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
    include: {
      _count: {
        select: {
          subcategories: true,
          products: { where: { deletedAt: null } },
        },
      },
    },
  });
}

export async function createAdminCategory(data, adminId) {
  const resolvedSlug = data.slug ? slugify(data.slug) : slugify(data.name);
  if (!resolvedSlug) {
    throw new BadRequestError("Could not derive a valid category slug.");
  }

  const existing = await prisma.category.findUnique({
    where: { slug: resolvedSlug },
    select: { id: true },
  });
  if (existing) {
    throw new ConflictError("A category with this slug already exists.");
  }

  const seoTitle = data.seoTitle || `${data.name} | Iraaitaa`;
  const metaDescription =
    data.metaDescription || data.description || `Explore ${data.name} at Iraaitaa.`;

  const created = await prisma.category.create({
    data: {
      name: data.name,
      slug: resolvedSlug,
      image: data.image,
      imageAlt: data.imageAlt ?? data.name,
      description: data.description ?? null,
      displayOrder: data.displayOrder,
      isActive: data.isActive,
      seoTitle,
      metaDescription:
        metaDescription.length > 500
          ? metaDescription.slice(0, 497) + "..."
          : metaDescription,
    },
    include: {
      _count: {
        select: {
          subcategories: true,
          products: { where: { deletedAt: null } },
        },
      },
    },
  });

  await recordAuditLog({
    adminId,
    action: "CATEGORY_CREATED",
    entityType: "Category",
    entityId: created.id,
    details: { name: created.name, slug: created.slug },
  });

  return created;
}

export async function updateAdminCategory(id, data, adminId) {
  const numericId = parsePositiveId(id, "category ID");

  const existing = await prisma.category.findUnique({
    where: { id: numericId },
  });
  if (!existing) {
    throw new NotFoundError("Category not found");
  }

  let resolvedSlug = existing.slug;
  if (data.slug !== undefined) {
    resolvedSlug = data.slug
      ? slugify(data.slug)
      : slugify(data.name || existing.name);
    if (!resolvedSlug) {
      throw new BadRequestError("Could not derive a valid category slug.");
    }
    const slugMatch = await prisma.category.findUnique({
      where: { slug: resolvedSlug },
      select: { id: true },
    });
    if (slugMatch && slugMatch.id !== numericId) {
      throw new ConflictError("A category with this slug already exists.");
    }
  }

  const nextName = data.name ?? existing.name;
  const nextDescription =
    data.description !== undefined ? data.description : existing.description;

  const updated = await prisma.category.update({
    where: { id: numericId },
    data: {
      name: nextName,
      slug: resolvedSlug,
      image: data.image ?? existing.image,
      imageAlt:
        data.imageAlt !== undefined ? data.imageAlt : existing.imageAlt,
      description: nextDescription,
      displayOrder:
        data.displayOrder !== undefined
          ? data.displayOrder
          : existing.displayOrder,
      isActive:
        data.isActive !== undefined ? data.isActive : existing.isActive,
      seoTitle:
        data.seoTitle !== undefined
          ? data.seoTitle || `${nextName} | Iraaitaa`
          : existing.seoTitle,
      metaDescription:
        data.metaDescription !== undefined
          ? data.metaDescription
          : existing.metaDescription,
    },
    include: {
      _count: {
        select: {
          subcategories: true,
          products: { where: { deletedAt: null } },
        },
      },
    },
  });

  if (data.image && data.image !== existing.image) {
    await safeRemoveLocalUpload(existing.image);
  }

  await recordAuditLog({
    adminId,
    action: "CATEGORY_UPDATED",
    entityType: "Category",
    entityId: updated.id,
    details: { name: updated.name, slug: updated.slug },
  });

  return updated;
}

export async function reorderAdminCategories(items, adminId) {
  await prisma.$transaction(
    items.map((item) =>
      prisma.category.update({
        where: { id: item.id },
        data: { displayOrder: item.displayOrder },
      })
    )
  );

  await recordAuditLog({
    adminId,
    action: "CATEGORIES_REORDERED",
    entityType: "Category",
    entityId: "bulk",
    details: { items },
  });

  return listAdminCategories();
}

export async function deleteAdminCategory(id, adminId) {
  const numericId = parsePositiveId(id, "category ID");

  const category = await prisma.category.findUnique({
    where: { id: numericId },
    include: {
      _count: {
        select: {
          subcategories: true,
          products: { where: { deletedAt: null } },
        },
      },
    },
  });

  if (!category) {
    throw new NotFoundError("Category not found");
  }

  if (category._count.subcategories > 0) {
    throw new ConflictError(
      `Cannot delete category "${category.name}" because it has ${category._count.subcategories} subcategor${category._count.subcategories === 1 ? "y" : "ies"}. Delete or reassign them first.`
    );
  }

  if (category._count.products > 0) {
    throw new ConflictError(
      `Cannot delete category "${category.name}" because it contains ${category._count.products} product(s).`
    );
  }

  // Check if any soft-deleted products reference this category via FK
  const softDeletedCount = await prisma.product.count({
    where: { categoryId: numericId, deletedAt: { not: null } },
  });
  if (softDeletedCount > 0) {
    throw new ConflictError(
      `Cannot delete category "${category.name}" because archived products reference it. Deactivate it instead.`
    );
  }

  await prisma.category.delete({ where: { id: numericId } });
  await safeRemoveLocalUpload(category.image);

  await recordAuditLog({
    adminId,
    action: "CATEGORY_DELETED",
    entityType: "Category",
    entityId: numericId,
    details: { name: category.name },
  });

  return { deletedId: numericId };
}

// ==================== SUBCATEGORIES ====================

export async function listAdminSubcategories(categoryId) {
  return prisma.subcategory.findMany({
    where: categoryId ? { categoryId: Number(categoryId) } : undefined,
    orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
    include: {
      category: { select: { id: true, name: true, slug: true } },
      _count: {
        select: {
          products: { where: { deletedAt: null } },
        },
      },
    },
  });
}

export async function createAdminSubcategory(data, adminId) {
  const parentCategory = await prisma.category.findUnique({
    where: { id: data.categoryId },
  });
  if (!parentCategory) {
    throw new BadRequestError("Parent category does not exist.");
  }

  const resolvedSlug = data.slug ? slugify(data.slug) : slugify(data.name);
  if (!resolvedSlug) {
    throw new BadRequestError("Could not derive a valid subcategory slug.");
  }

  const existing = await prisma.subcategory.findUnique({
    where: {
      categoryId_slug: {
        categoryId: data.categoryId,
        slug: resolvedSlug,
      },
    },
    select: { id: true },
  });
  if (existing) {
    throw new ConflictError(
      "A subcategory with this slug already exists in the selected category."
    );
  }

  const seoTitle =
    data.seoTitle || `${data.name} — ${parentCategory.name} | Iraaitaa`;
  const metaDescription =
    data.metaDescription ||
    data.description ||
    `Explore ${data.name.toLowerCase()} in ${parentCategory.name.toLowerCase()} at Iraaitaa.`;

  const created = await prisma.subcategory.create({
    data: {
      categoryId: data.categoryId,
      name: data.name,
      slug: resolvedSlug,
      image: data.image ?? null,
      description: data.description ?? null,
      displayOrder: data.displayOrder,
      isActive: data.isActive,
      seoTitle,
      metaDescription:
        metaDescription.length > 500
          ? metaDescription.slice(0, 497) + "..."
          : metaDescription,
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      _count: {
        select: {
          products: { where: { deletedAt: null } },
        },
      },
    },
  });

  await recordAuditLog({
    adminId,
    action: "SUBCATEGORY_CREATED",
    entityType: "Subcategory",
    entityId: created.id,
    details: { name: created.name, categoryId: created.categoryId },
  });

  return created;
}

export async function updateAdminSubcategory(id, data, adminId) {
  const numericId = parsePositiveId(id, "subcategory ID");

  const existing = await prisma.subcategory.findUnique({
    where: { id: numericId },
    include: { category: true },
  });
  if (!existing) {
    throw new NotFoundError("Subcategory not found");
  }

  const targetCategoryId = data.categoryId ?? existing.categoryId;
  const parentCategory =
    targetCategoryId === existing.categoryId
      ? existing.category
      : await prisma.category.findUnique({ where: { id: targetCategoryId } });

  if (!parentCategory) {
    throw new BadRequestError("Parent category does not exist.");
  }

  // If moving subcategory to a different category, keep any existing products consistent
  const nextName = data.name ?? existing.name;
  let resolvedSlug = existing.slug;
  if (data.slug !== undefined || targetCategoryId !== existing.categoryId) {
    resolvedSlug = data.slug
      ? slugify(data.slug)
      : data.slug === ""
      ? slugify(nextName)
      : existing.slug;
    if (!resolvedSlug) {
      throw new BadRequestError("Could not derive a valid subcategory slug.");
    }
    const dup = await prisma.subcategory.findUnique({
      where: {
        categoryId_slug: {
          categoryId: targetCategoryId,
          slug: resolvedSlug,
        },
      },
      select: { id: true },
    });
    if (dup && dup.id !== numericId) {
      throw new ConflictError(
        "A subcategory with this slug already exists in that category."
      );
    }
  }

  const updated = await prisma.$transaction(async (tx) => {
    if (targetCategoryId !== existing.categoryId) {
      await tx.product.updateMany({
        where: { subcategoryId: numericId },
        data: { categoryId: targetCategoryId },
      });
    }

    return tx.subcategory.update({
      where: { id: numericId },
      data: {
        categoryId: targetCategoryId,
        name: nextName,
        slug: resolvedSlug,
        image: data.image !== undefined ? data.image : existing.image,
        description:
          data.description !== undefined
            ? data.description
            : existing.description,
        displayOrder:
          data.displayOrder !== undefined
            ? data.displayOrder
            : existing.displayOrder,
        isActive:
          data.isActive !== undefined ? data.isActive : existing.isActive,
        seoTitle:
          data.seoTitle !== undefined
            ? data.seoTitle || `${nextName} — ${parentCategory.name} | Iraaitaa`
            : existing.seoTitle,
        metaDescription:
          data.metaDescription !== undefined
            ? data.metaDescription
            : existing.metaDescription,
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        _count: {
          select: {
            products: { where: { deletedAt: null } },
          },
        },
      },
    });
  });

  if (data.image !== undefined && data.image !== existing.image) {
    await safeRemoveLocalUpload(existing.image);
  }

  await recordAuditLog({
    adminId,
    action: "SUBCATEGORY_UPDATED",
    entityType: "Subcategory",
    entityId: updated.id,
    details: { name: updated.name, categoryId: updated.categoryId },
  });

  return updated;
}

export async function reorderAdminSubcategories(items, adminId) {
  await prisma.$transaction(
    items.map((item) =>
      prisma.subcategory.update({
        where: { id: item.id },
        data: { displayOrder: item.displayOrder },
      })
    )
  );

  await recordAuditLog({
    adminId,
    action: "SUBCATEGORIES_REORDERED",
    entityType: "Subcategory",
    entityId: "bulk",
    details: { items },
  });

  return listAdminSubcategories();
}

export async function deleteAdminSubcategory(
  id,
  { reassignToSubcategoryId } = {},
  adminId
) {
  const numericId = parsePositiveId(id, "subcategory ID");

  const subcategory = await prisma.subcategory.findUnique({
    where: { id: numericId },
  });
  if (!subcategory) {
    throw new NotFoundError("Subcategory not found");
  }

  const [activeProductCount, totalProductCount] = await Promise.all([
    prisma.product.count({
      where: { subcategoryId: numericId, deletedAt: null },
    }),
    prisma.product.count({
      where: { subcategoryId: numericId },
    }),
  ]);

  if (activeProductCount > 0 && !reassignToSubcategoryId) {
    throw new ConflictError(
      `Cannot delete subcategory "${subcategory.name}" because it contains ${activeProductCount} product(s). Reassign products to another subcategory first.`
    );
  }

  if (reassignToSubcategoryId) {
    if (Number(reassignToSubcategoryId) === numericId) {
      throw new BadRequestError(
        "Cannot reassign products to the same subcategory being deleted."
      );
    }

    const targetSub = await prisma.subcategory.findUnique({
      where: { id: Number(reassignToSubcategoryId) },
    });
    if (!targetSub) {
      throw new BadRequestError("Target reassignment subcategory not found.");
    }

    await prisma.$transaction(async (tx) => {
      await tx.product.updateMany({
        where: { subcategoryId: numericId },
        data: {
          categoryId: targetSub.categoryId,
          subcategoryId: targetSub.id,
        },
      });
      await tx.subcategory.delete({ where: { id: numericId } });
    });
  } else if (totalProductCount > 0) {
    // Only soft-deleted products exist; reassigning or blocking FK violation
    throw new ConflictError(
      `Cannot delete subcategory "${subcategory.name}" because archived products reference it. Reassign those products to another subcategory or deactivate this subcategory instead.`
    );
  } else {
    await prisma.subcategory.delete({ where: { id: numericId } });
  }

  await safeRemoveLocalUpload(subcategory.image);

  await recordAuditLog({
    adminId,
    action: "SUBCATEGORY_DELETED",
    entityType: "Subcategory",
    entityId: numericId,
    details: {
      name: subcategory.name,
      reassignedTo: reassignToSubcategoryId || null,
    },
  });

  return { deletedId: numericId };
}
