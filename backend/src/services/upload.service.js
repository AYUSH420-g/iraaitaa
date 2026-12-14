import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { env } from "../config/env.js";
import {
  deleteCloudinaryImageByUrl,
  isCloudinaryConfigured,
  uploadBufferToCloudinary,
} from "../config/cloudinary.js";
import { ProductImage } from "../models/ProductImage.model.js";
import { isValidObjectId } from "../models/helpers.js";
import { BadRequestError, NotFoundError } from "../utils/errors.js";
import { recordAuditLog } from "../utils/audit.js";

const MIME_TO_EXTENSION = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

function matchesImageMagicBytes(buffer, mimetype) {
  if (!buffer || buffer.length < 12) return false;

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
}

/**
 * Checks magic-byte signatures for JPEG, PNG, WebP, and AVIF images.
 */
async function hasValidImageMagicBytes(file) {
  if (Buffer.isBuffer(file?.buffer)) {
    return matchesImageMagicBytes(file.buffer.subarray(0, 16), file.mimetype);
  }
  if (!file?.path) return false;

  const handle = await fs.open(file.path, "r");
  try {
    const buffer = Buffer.alloc(16);
    const { bytesRead } = await handle.read(buffer, 0, 16, 0);
    if (bytesRead < 12) return false;
    return matchesImageMagicBytes(buffer, file.mimetype);
  } finally {
    await handle.close();
  }
}

async function readFileBuffer(file) {
  if (Buffer.isBuffer(file?.buffer)) return file.buffer;
  if (file?.path) return fs.readFile(file.path);
  throw new BadRequestError("Uploaded file buffer is missing.");
}

async function writeLocalUploadFallback(file, buffer) {
  await fs.mkdir(env.uploadsDir, { recursive: true });
  const ext = path.extname(file.originalname || "").toLowerCase();
  const safeExt =
    ext && [".jpg", ".jpeg", ".png", ".webp", ".avif"].includes(ext)
      ? ext
      : MIME_TO_EXTENSION[file.mimetype] || ".jpg";
  const uniqueName = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${safeExt}`;
  const destination = path.resolve(env.uploadsDir, uniqueName);
  await fs.writeFile(destination, buffer);
  return `/uploads/${uniqueName}`;
}

export async function safeRemoveUploadedAsset(imageUrl) {
  if (!imageUrl || typeof imageUrl !== "string") return;

  if (imageUrl.startsWith("/uploads/")) {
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
    return;
  }

  if (isCloudinaryConfigured()) {
    await deleteCloudinaryImageByUrl(imageUrl);
  }
}

export const safeRemoveLocalUpload = safeRemoveUploadedAsset;

export async function processUploadedImages(files, adminId) {
  if (!files || files.length === 0) {
    throw new BadRequestError("Please select at least one image file to upload");
  }

  // Validate all files up front before uploading any to Cloudinary/disk
  const buffers = [];
  for (const file of files) {
    const valid = await hasValidImageMagicBytes(file);
    if (!valid) {
      if (file.path) {
        await fs.unlink(file.path).catch(() => {});
      }
      throw new BadRequestError(
        `File "${file.originalname}" is not a valid JPEG, PNG, WebP, or AVIF image.`
      );
    }
    buffers.push(await readFileBuffer(file));
  }

  const useCloudinary = isCloudinaryConfigured();
  const uploaded = [];

  try {
    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      const buffer = buffers[i];

      if (useCloudinary) {
        const result = await uploadBufferToCloudinary(buffer, {
          originalName: file.originalname,
        });
        uploaded.push({
          imageUrl: result.imageUrl,
          publicId: result.publicId,
          storage: "cloudinary",
          originalName: file.originalname,
          size: file.size,
          mimetype: file.mimetype,
        });
      } else {
        const localUrl = await writeLocalUploadFallback(file, buffer);
        uploaded.push({
          imageUrl: localUrl,
          storage: "local",
          originalName: file.originalname,
          size: file.size,
          mimetype: file.mimetype,
        });
      }
    }
  } catch (err) {
    for (const item of uploaded) {
      await safeRemoveUploadedAsset(item.imageUrl).catch(() => {});
    }
    if (err instanceof BadRequestError) {
      throw err;
    }
    throw new BadRequestError(
      err?.message || "Failed to upload image to Cloudinary."
    );
  }

  await recordAuditLog({
    adminId,
    action: "IMAGES_UPLOADED",
    entityType: "Upload",
    entityId: String(uploaded.length),
    details: {
      storage: useCloudinary ? "cloudinary" : "local",
      files: uploaded.map((v) => v.imageUrl),
    },
  });

  return uploaded;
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

  const stillUsed = await ProductImage.exists({ imageUrl: image.imageUrl });
  if (!stillUsed) {
    await safeRemoveUploadedAsset(image.imageUrl);
  }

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
