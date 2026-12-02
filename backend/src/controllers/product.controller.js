import {
  createProductSchema,
  productListQuerySchema,
  updateProductSchema,
  updateProductStatusSchema,
} from "../validators/product.validator.js";
import {
  createAdminProduct,
  getAdminProductById,
  listAdminProducts,
  softDeleteAdminProduct,
  updateAdminProduct,
  updateAdminProductStatus,
} from "../services/product.service.js";

export async function listProducts(req, res, next) {
  try {
    const query = productListQuerySchema.parse(req.query);
    const result = await listAdminProducts(query);
    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getProduct(req, res, next) {
  try {
    const product = await getAdminProductById(req.params.id);
    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (err) {
    return next(err);
  }
}

export async function createProduct(req, res, next) {
  try {
    const parsed = createProductSchema.parse(req.body);
    const created = await createAdminProduct(parsed, req.admin.id);
    return res.status(201).json({
      success: true,
      data: created,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const parsed = updateProductSchema.parse(req.body);
    const updated = await updateAdminProduct(
      req.params.id,
      parsed,
      req.admin.id
    );
    return res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateProductStatus(req, res, next) {
  try {
    const parsed = updateProductStatusSchema.parse(req.body);
    const updated = await updateAdminProductStatus(
      req.params.id,
      parsed.isActive,
      req.admin.id
    );
    return res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const result = await softDeleteAdminProduct(req.params.id, req.admin.id);
    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}
