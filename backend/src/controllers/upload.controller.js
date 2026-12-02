import {
  deleteProductImageById,
  processUploadedImages,
} from "../services/upload.service.js";

export async function uploadImages(req, res, next) {
  try {
    const files = req.files || [];
    const uploaded = await processUploadedImages(files, req.admin.id);
    return res.status(201).json({
      success: true,
      data: { images: uploaded },
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteImage(req, res, next) {
  try {
    const result = await deleteProductImageById(req.params.id, req.admin.id);
    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}
