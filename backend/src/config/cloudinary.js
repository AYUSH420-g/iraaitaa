import { v2 as cloudinary } from "cloudinary";
import { env } from "./env.js";

let configuredKey = "";

export function isCloudinaryConfigured() {
  return Boolean(
    env.cloudinary.cloudName &&
      env.cloudinary.apiKey &&
      env.cloudinary.apiSecret
  );
}

export function ensureCloudinaryConfigured() {
  if (!isCloudinaryConfigured()) {
    return false;
  }

  const nextKey = `${env.cloudinary.cloudName}:${env.cloudinary.apiKey}:${env.cloudinary.apiSecret}`;
  if (configuredKey !== nextKey) {
    cloudinary.config({
      cloud_name: env.cloudinary.cloudName,
      api_key: env.cloudinary.apiKey,
      api_secret: env.cloudinary.apiSecret,
      secure: true,
    });
    configuredKey = nextKey;
  }

  return true;
}

/**
 * Injects Cloudinary automatic format & quality (f_auto,q_auto) into a delivery URL
 * so images load rapidly as AVIF/WebP across browsers.
 */
export function buildCloudinaryOptimizedUrl(secureUrl) {
  if (!secureUrl || typeof secureUrl !== "string") return secureUrl;
  const marker = "/image/upload/";
  const idx = secureUrl.indexOf(marker);
  if (idx === -1) return secureUrl;

  const prefix = secureUrl.slice(0, idx + marker.length);
  const rest = secureUrl.slice(idx + marker.length);
  const firstSegment = rest.split("/")[0] || "";

  if (firstSegment.includes("f_auto") || firstSegment.includes("q_auto")) {
    return secureUrl;
  }

  return `${prefix}f_auto,q_auto/${rest}`;
}

/**
 * Extracts the Cloudinary public_id from a res.cloudinary.com delivery URL for our cloud.
 * Returns null if the URL is not a Cloudinary asset belonging to the configured cloud.
 */
export function extractCloudinaryPublicId(imageUrl) {
  if (!imageUrl || typeof imageUrl !== "string") return null;
  if (!env.cloudinary.cloudName) return null;

  try {
    const parsed = new URL(imageUrl);
    if (parsed.hostname !== "res.cloudinary.com") return null;

    const marker = `/${env.cloudinary.cloudName}/image/upload/`;
    const idx = parsed.pathname.indexOf(marker);
    if (idx === -1) return null;

    const rest = parsed.pathname.slice(idx + marker.length);
    const segments = rest.split("/").filter(Boolean);
    if (!segments.length) return null;

    // Strip optional transformation segments before version segment (v123456...) or publicId
    const versionIdx = segments.findIndex((seg) => /^v\d+$/.test(seg));
    const publicSegments =
      versionIdx !== -1
        ? segments.slice(versionIdx + 1)
        : segments[0].includes(",") || segments[0].includes("_")
        ? segments.slice(1)
        : segments;

    if (!publicSegments.length) return null;

    const joined = publicSegments.join("/");
    return joined.replace(/\.[^/.]+$/, "");
  } catch {
    return null;
  }
}

function sanitizePublicIdBase(filename = "") {
  const base = String(filename)
    .replace(/\.[^/.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 64);
  return base || "image";
}

export async function uploadBufferToCloudinary(
  buffer,
  { originalName = "image", folder = env.cloudinary.folder, publicId } = {}
) {
  if (!ensureCloudinaryConfigured()) {
    throw new Error("Cloudinary credentials are not configured.");
  }

  const resolvedFolder = String(folder || env.cloudinary.folder || "iraaitaa")
    .trim()
    .replace(/^\/+|\/+$/g, "");

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: "image",
        folder: resolvedFolder,
        ...(publicId
          ? { public_id: publicId, overwrite: true, unique_filename: false }
          : {
              public_id: `${sanitizePublicIdBase(originalName)}-${Date.now()}`,
              unique_filename: true,
              overwrite: false,
            }),
      },
      (error, result) => {
        if (error || !result?.secure_url) {
          return reject(
            error || new Error("Cloudinary did not return a secure URL.")
          );
        }
        return resolve({
          imageUrl: buildCloudinaryOptimizedUrl(result.secure_url),
          rawUrl: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          format: result.format,
          bytes: result.bytes,
        });
      }
    );

    uploadStream.end(buffer);
  });
}

export async function deleteCloudinaryImageByUrl(imageUrl) {
  if (!ensureCloudinaryConfigured()) return false;
  const publicId = extractCloudinaryPublicId(imageUrl);
  if (!publicId) return false;

  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
      invalidate: true,
    });
    return true;
  } catch (err) {
    console.error("Failed to remove Cloudinary asset:", publicId, err);
    return false;
  }
}

export { cloudinary };
