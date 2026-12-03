import { Category } from "../models/Category.model.js";
import { Subcategory } from "../models/Subcategory.model.js";
import { Product } from "../models/Product.model.js";
import { isValidObjectId } from "../models/helpers.js";
import { slugify } from "../utils/slug.js";
import { recordAuditLog } from "../utils/audit.js";
import { safeRemoveLocalUpload } from "./upload.service.js";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "../utils/errors.js";

function assertObjectId(id, label = "ID") {
  if (!isValidObjectId(String(id))) {
    throw new BadRequestError(`Invalid ${label}`);
  }
  return String(id);
}

// ==================== CATEGORIES ====================

export async function listAdminCategories() {
  const [categories, subCounts, prodCounts] = await Promise.all([
    Category.find().sort({ displayOrder: 1, _id: 1 }).lean(),
    Subcategory.aggregate([
      { $group: { _id: "$categoryId", count: { $sum: 1 } } },
    ]),
    Product.aggregate([
      { $match: { deletedAt: null } },
      { $group: { _id: "$categoryId", count: { $sum: 1 } } },
    ]),
  ]);

  const subMap = new Map(subCounts.map((s) => [String(s._id), s.count]));
  const prodMap = new Map(prodCounts.map((p) => [String(p._id), p.count]));

  return categories.map((cat) => {
    const id = String(cat._id);
    return {
      ...cat,
      id,
      _id: undefined,
      __v: undefined,
      _count: {
        subcategories: subMap.get(id) || 0,
        products: prodMap.get(id) || 0,
      },
    };
  });
}

export async function createAdminCategory(data, adminId) {
  const resolvedSlug = data.slug ? slugify(data.slug) : slugify(data.name);
  if (!resolvedSlug) {
    throw new BadRequestError("Could not derive a valid category slug.");
  }

  const existing = await Category.findOne({ slug: resolvedSlug }).select("_id");
  if (existing) {
    throw new ConflictError("A category with this slug already exists.");
  }

  const seoTitle = data.seoTitle || `${data.name} | Iraaitaa`;
  const metaDescription =
    data.metaDescription ||
    data.description ||
    `Explore ${data.name} at Iraaitaa.`;

  const created = await Category.create({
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
  });

  await recordAuditLog({
    adminId,
    action: "CATEGORY_CREATED",
    entityType: "Category",
    entityId: String(created._id),
    details: { name: created.name, slug: created.slug },
  });

  return {
    ...created.toJSON(),
    _count: { subcategories: 0, products: 0 },
  };
}

export async function updateAdminCategory(id, data, adminId) {
  const categoryId = assertObjectId(id, "category ID");

  const existing = await Category.findById(categoryId);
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
    const slugMatch = await Category.findOne({ slug: resolvedSlug }).select(
      "_id"
    );
    if (slugMatch && String(slugMatch._id) !== categoryId) {
      throw new ConflictError("A category with this slug already exists.");
    }
  }

  const nextName = data.name ?? existing.name;
  const previousImage = existing.image;

  existing.name = nextName;
  existing.slug = resolvedSlug;
  if (data.image !== undefined) existing.image = data.image;
  if (data.imageAlt !== undefined) existing.imageAlt = data.imageAlt;
  if (data.description !== undefined) existing.description = data.description;
  if (data.displayOrder !== undefined) existing.displayOrder = data.displayOrder;
  if (data.isActive !== undefined) existing.isActive = data.isActive;
  if (data.seoTitle !== undefined) {
    existing.seoTitle = data.seoTitle || `${nextName} | Iraaitaa`;
  }
  if (data.metaDescription !== undefined) {
    existing.metaDescription = data.metaDescription;
  }

  const updated = await existing.save();

  if (data.image && data.image !== previousImage) {
    await safeRemoveLocalUpload(previousImage);
  }

  await recordAuditLog({
    adminId,
    action: "CATEGORY_UPDATED",
    entityType: "Category",
    entityId: String(updated._id),
    details: { name: updated.name, slug: updated.slug },
  });

  const [subCount, prodCount] = await Promise.all([
    Subcategory.countDocuments({ categoryId }),
    Product.countDocuments({ categoryId, deletedAt: null }),
  ]);

  return {
    ...updated.toJSON(),
    _count: { subcategories: subCount, products: prodCount },
  };
}

export async function reorderAdminCategories(items, adminId) {
  await Category.bulkWrite(
    items.map((item) => ({
      updateOne: {
        filter: { _id: item.id },
        update: { $set: { displayOrder: item.displayOrder } },
      },
    }))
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
  const categoryId = assertObjectId(id, "category ID");

  const category = await Category.findById(categoryId);
  if (!category) {
    throw new NotFoundError("Category not found");
  }

  const [subCount, activeProdCount, softDeletedCount] = await Promise.all([
    Subcategory.countDocuments({ categoryId }),
    Product.countDocuments({ categoryId, deletedAt: null }),
    Product.countDocuments({ categoryId, deletedAt: { $ne: null } }),
  ]);

  if (subCount > 0) {
    throw new ConflictError(
      `Cannot delete category "${category.name}" because it has ${subCount} subcategor${subCount === 1 ? "y" : "ies"}. Delete or reassign them first.`
    );
  }

  if (activeProdCount > 0) {
    throw new ConflictError(
      `Cannot delete category "${category.name}" because it contains ${activeProdCount} product(s).`
    );
  }

  if (softDeletedCount > 0) {
    throw new ConflictError(
      `Cannot delete category "${category.name}" because archived products reference it. Deactivate it instead.`
    );
  }

  await Category.findByIdAndDelete(categoryId);
  await safeRemoveLocalUpload(category.image);

  await recordAuditLog({
    adminId,
    action: "CATEGORY_DELETED",
    entityType: "Category",
    entityId: categoryId,
    details: { name: category.name },
  });

  return { deletedId: categoryId };
}

// ==================== SUBCATEGORIES ====================

export async function listAdminSubcategories(categoryId) {
  const filter = {};
  if (categoryId) {
    assertObjectId(categoryId, "category ID");
    filter.categoryId = categoryId;
  }

  const [subcategories, prodCounts] = await Promise.all([
    Subcategory.find(filter)
      .sort({ displayOrder: 1, _id: 1 })
      .populate({ path: "categoryId", select: "name slug" })
      .lean(),
    Product.aggregate([
      { $match: { deletedAt: null } },
      { $group: { _id: "$subcategoryId", count: { $sum: 1 } } },
    ]),
  ]);

  const prodMap = new Map(prodCounts.map((p) => [String(p._id), p.count]));

  return subcategories.map((sub) => {
    const id = String(sub._id);
    const parent = sub.categoryId;
    return {
      ...sub,
      id,
      _id: undefined,
      __v: undefined,
      categoryId: parent?._id ? String(parent._id) : String(sub.categoryId),
      category: parent?._id
        ? { id: String(parent._id), name: parent.name, slug: parent.slug }
        : null,
      _count: {
        products: prodMap.get(id) || 0,
      },
    };
  });
}

export async function createAdminSubcategory(data, adminId) {
  const parentCategory = await Category.findById(data.categoryId);
  if (!parentCategory) {
    throw new BadRequestError("Parent category does not exist.");
  }

  const resolvedSlug = data.slug ? slugify(data.slug) : slugify(data.name);
  if (!resolvedSlug) {
    throw new BadRequestError("Could not derive a valid subcategory slug.");
  }

  const existing = await Subcategory.findOne({
    categoryId: data.categoryId,
    slug: resolvedSlug,
  }).select("_id");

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

  const created = await Subcategory.create({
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
  });

  await recordAuditLog({
    adminId,
    action: "SUBCATEGORY_CREATED",
    entityType: "Subcategory",
    entityId: String(created._id),
    details: { name: created.name, categoryId: String(created.categoryId) },
  });

  return {
    ...created.toJSON(),
    categoryId: String(parentCategory._id),
    category: {
      id: String(parentCategory._id),
      name: parentCategory.name,
      slug: parentCategory.slug,
    },
    _count: { products: 0 },
  };
}

export async function updateAdminSubcategory(id, data, adminId) {
  const subId = assertObjectId(id, "subcategory ID");

  const existing = await Subcategory.findById(subId);
  if (!existing) {
    throw new NotFoundError("Subcategory not found");
  }

  const targetCategoryId = data.categoryId ?? String(existing.categoryId);
  const parentCategory = await Category.findById(targetCategoryId);
  if (!parentCategory) {
    throw new BadRequestError("Parent category does not exist.");
  }

  const nextName = data.name ?? existing.name;
  let resolvedSlug = existing.slug;
  if (
    data.slug !== undefined ||
    targetCategoryId !== String(existing.categoryId)
  ) {
    resolvedSlug = data.slug
      ? slugify(data.slug)
      : data.slug === ""
      ? slugify(nextName)
      : existing.slug;
    if (!resolvedSlug) {
      throw new BadRequestError("Could not derive a valid subcategory slug.");
    }
    const dup = await Subcategory.findOne({
      categoryId: targetCategoryId,
      slug: resolvedSlug,
    }).select("_id");
    if (dup && String(dup._id) !== subId) {
      throw new ConflictError(
        "A subcategory with this slug already exists in that category."
      );
    }
  }

  const previousImage = existing.image;

  if (targetCategoryId !== String(existing.categoryId)) {
    await Product.updateMany(
      { subcategoryId: subId },
      { $set: { categoryId: targetCategoryId } }
    );
  }

  existing.categoryId = targetCategoryId;
  existing.name = nextName;
  existing.slug = resolvedSlug;
  if (data.image !== undefined) existing.image = data.image;
  if (data.description !== undefined) existing.description = data.description;
  if (data.displayOrder !== undefined) existing.displayOrder = data.displayOrder;
  if (data.isActive !== undefined) existing.isActive = data.isActive;
  if (data.seoTitle !== undefined) {
    existing.seoTitle =
      data.seoTitle || `${nextName} — ${parentCategory.name} | Iraaitaa`;
  }
  if (data.metaDescription !== undefined) {
    existing.metaDescription = data.metaDescription;
  }

  const updated = await existing.save();

  if (data.image !== undefined && data.image !== previousImage) {
    await safeRemoveLocalUpload(previousImage);
  }

  await recordAuditLog({
    adminId,
    action: "SUBCATEGORY_UPDATED",
    entityType: "Subcategory",
    entityId: String(updated._id),
    details: { name: updated.name, categoryId: String(updated.categoryId) },
  });

  const prodCount = await Product.countDocuments({
    subcategoryId: subId,
    deletedAt: null,
  });

  return {
    ...updated.toJSON(),
    categoryId: String(parentCategory._id),
    category: {
      id: String(parentCategory._id),
      name: parentCategory.name,
      slug: parentCategory.slug,
    },
    _count: { products: prodCount },
  };
}

export async function reorderAdminSubcategories(items, adminId) {
  await Subcategory.bulkWrite(
    items.map((item) => ({
      updateOne: {
        filter: { _id: item.id },
        update: { $set: { displayOrder: item.displayOrder } },
      },
    }))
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
  const subId = assertObjectId(id, "subcategory ID");

  const subcategory = await Subcategory.findById(subId);
  if (!subcategory) {
    throw new NotFoundError("Subcategory not found");
  }

  const [activeProductCount, totalProductCount] = await Promise.all([
    Product.countDocuments({ subcategoryId: subId, deletedAt: null }),
    Product.countDocuments({ subcategoryId: subId }),
  ]);

  if (activeProductCount > 0 && !reassignToSubcategoryId) {
    throw new ConflictError(
      `Cannot delete subcategory "${subcategory.name}" because it contains ${activeProductCount} product(s). Reassign products to another subcategory first.`
    );
  }

  if (reassignToSubcategoryId) {
    if (String(reassignToSubcategoryId) === subId) {
      throw new BadRequestError(
        "Cannot reassign products to the same subcategory being deleted."
      );
    }

    const targetSub = await Subcategory.findById(reassignToSubcategoryId);
    if (!targetSub) {
      throw new BadRequestError("Target reassignment subcategory not found.");
    }

    await Product.updateMany(
      { subcategoryId: subId },
      {
        $set: {
          categoryId: targetSub.categoryId,
          subcategoryId: targetSub._id,
        },
      }
    );
    await Subcategory.findByIdAndDelete(subId);
  } else if (totalProductCount > 0) {
    throw new ConflictError(
      `Cannot delete subcategory "${subcategory.name}" because archived products reference it. Reassign those products to another subcategory or deactivate this subcategory instead.`
    );
  } else {
    await Subcategory.findByIdAndDelete(subId);
  }

  await safeRemoveLocalUpload(subcategory.image);

  await recordAuditLog({
    adminId,
    action: "SUBCATEGORY_DELETED",
    entityType: "Subcategory",
    entityId: subId,
    details: {
      name: subcategory.name,
      reassignedTo: reassignToSubcategoryId || null,
    },
  });

  return { deletedId: subId };
}
