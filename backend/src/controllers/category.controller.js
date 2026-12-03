import {
  createCategorySchema,
  createSubcategorySchema,
  deleteSubcategorySchema,
  reorderSchema,
  updateCategorySchema,
  updateSubcategorySchema,
} from "../validators/category.validator.js";
import {
  createAdminCategory,
  createAdminSubcategory,
  deleteAdminCategory,
  deleteAdminSubcategory,
  listAdminCategories,
  listAdminSubcategories,
  reorderAdminCategories,
  reorderAdminSubcategories,
  updateAdminCategory,
  updateAdminSubcategory,
} from "../services/category.service.js";

// ==================== CATEGORIES ====================

export async function listCategories(_req, res, next) {
  try {
    const categories = await listAdminCategories();
    return res.status(200).json({ success: true, data: categories });
  } catch (err) {
    return next(err);
  }
}

export async function createCategory(req, res, next) {
  try {
    const parsed = createCategorySchema.parse(req.body);
    const created = await createAdminCategory(parsed, req.admin.id);
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const parsed = updateCategorySchema.parse(req.body);
    const updated = await updateAdminCategory(
      req.params.id,
      parsed,
      req.admin.id
    );
    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
}

export async function reorderCategories(req, res, next) {
  try {
    const parsed = reorderSchema.parse(req.body);
    const items = await reorderAdminCategories(parsed.items, req.admin.id);
    return res.status(200).json({ success: true, data: items });
  } catch (err) {
    return next(err);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    const result = await deleteAdminCategory(req.params.id, req.admin.id);
    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    return next(err);
  }
}

// ==================== SUBCATEGORIES ====================

export async function listSubcategories(req, res, next) {
  try {
    const categoryId =
      typeof req.query.categoryId === "string" && req.query.categoryId.trim()
        ? req.query.categoryId.trim()
        : undefined;
    const subcategories = await listAdminSubcategories(categoryId);
    return res.status(200).json({ success: true, data: subcategories });
  } catch (err) {
    return next(err);
  }
}

export async function createSubcategory(req, res, next) {
  try {
    const parsed = createSubcategorySchema.parse(req.body);
    const created = await createAdminSubcategory(parsed, req.admin.id);
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
}

export async function updateSubcategory(req, res, next) {
  try {
    const parsed = updateSubcategorySchema.parse(req.body);
    const updated = await updateAdminSubcategory(
      req.params.id,
      parsed,
      req.admin.id
    );
    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
}

export async function reorderSubcategories(req, res, next) {
  try {
    const parsed = reorderSchema.parse(req.body);
    const items = await reorderAdminSubcategories(parsed.items, req.admin.id);
    return res.status(200).json({ success: true, data: items });
  } catch (err) {
    return next(err);
  }
}

export async function deleteSubcategory(req, res, next) {
  try {
    const parsed = deleteSubcategorySchema.parse(req.body || {});
    const result = await deleteAdminSubcategory(
      req.params.id,
      parsed,
      req.admin.id
    );
    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    return next(err);
  }
}
