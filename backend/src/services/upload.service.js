import fs from "node:fs/promises";
import path from "node:path";
import { env } from "../config/env.js";
import { ProductImage } from "../models/ProductImage.model.js";
import { isValidObjectId } from "../models/helpers.js";
import { BadRequestError, NotFoundError } from "../utils/errors.js";
import { recordAuditLog } from "../utils/audit.js";

/**
 * Checks magic-byte signatures for JPEG, PNG, WebP, and AVIF images.
 */
async function hasValidImageMagicBytes(filePath, mimetype) {
  const handle = await fs.open(filePath, "r");
  try {
    const buffer = Buffer.alloc(16);
    const { bytesRead } = await handle.read(buffer, 0, 16, 0);
    if (bytesRead < 12) return false;

    if (mimetype === "image/jpeg") {
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    }
    if (mimetype === "image/png") {
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
      );
    }
    if (mimetype === "image/webp") {
      return (
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP"
      );
    }
    if (mimetype === "image/avif") {
      const box = buffer.subarray(4, 12).toString("ascii");
      return box.startsWith("ftypavif") || box.startsWith("ftypavis");
    }
    return false;
  } finally {
    await handle.close();
  }
}

export async function safeRemoveLocalUpload(imageUrl) {
  if (!imageUrl || typeof imageUrl !== "string") return;
  if (!imageUrl.startsWith("/uploads/")) return;

  const filename = path.basename(imageUrl);
  const resolved = path.resolve(env.uploadsDir, filename);
  if (!resolved.startsWith(env.uploadsDir + path.sep)) return;

  try {
    await fs.unlink(resolved);
  } catch (err) {
    if (err.code !== "ENOENT") {
      console.error("Failed to remove uploaded file:", err);
    }
  }
}

export async function processUploadedImages(files, adminId) {
  if (!files || files.length === 0) {
    throw new BadRequestError("Please select at least one image file to upload");
  }

  const verified = [];

  for (const file of files) {
    const valid = await hasValidImageMagicBytes(file.path, file.mimetype);
    if (!valid) {
      await fs.unlink(file.path).catch(() => {});
      for (const item of verified) {
        await safeRemoveLocalUpload(item.imageUrl);
      }
      throw new BadRequestError(
        `File "${file.originalname}" is not a valid JPEG, PNG, WebP, or AVIF image.`
      );
    }

    verified.push({
      imageUrl: `/uploads/${file.filename}`,
      originalName: file.originalname,
      size: file.size,
      mimetype: file.mimetype,
    });
  }

  await recordAuditLog({
    adminId,
    action: "IMAGES_UPLOADED",
    entityType: "Upload",
    entityId: String(verified.length),
    details: { files: verified.map((v) => v.imageUrl) },
  });

  return verified;
}

export async function deleteProductImageById(imageId, adminId) {
  if (!isValidObjectId(String(imageId))) {
    throw new BadRequestError("Invalid image ID");
  }

  const image = await ProductImage.findById(imageId);
  if (!image) {
    throw new NotFoundError("Product image not found");
  }

  await ProductImage.findByIdAndDelete(imageId);

  if (image.isPrimary) {
    const nextImage = await ProductImage.findOne({
      productId: image.productId,
    }).sort({ displayOrder: 1 });
    if (nextImage) {
      nextImage.isPrimary = true;
      await nextImage.save();
    }
  }

  await safeRemoveLocalUpload(image.imageUrl);

  await recordAuditLog({
    adminId,
    action: "PRODUCT_IMAGE_DELETED",
    entityType: "ProductImage",
    entityId: String(imageId),
    details: {
      productId: String(image.productId),
      imageUrl: image.imageUrl,
    },
  });

  return { deletedId: String(imageId) };
}
