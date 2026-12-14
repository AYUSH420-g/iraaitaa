const CLOUDINARY_UPLOAD_MARKER = "/image/upload/";

export function isCloudinaryUrl(url) {
  if (typeof url !== "string") return false;
  return /^https:\/\/res\.cloudinary\.com\//i.test(url.trim());
}

/**
 * Injects Cloudinary delivery transformations (f_auto, q_auto, optional width)
 * so browsers receive AVIF/WebP at optimal compression directly from Cloudinary CDN.
 */
export function optimizeCloudinaryUrl(url, { width, quality = "auto" } = {}) {
  if (!isCloudinaryUrl(url)) return url;

  const trimmed = url.trim();
  const idx = trimmed.indexOf(CLOUDINARY_UPLOAD_MARKER);
  if (idx === -1) return trimmed;

  const prefix = trimmed.slice(0, idx + CLOUDINARY_UPLOAD_MARKER.length);
  const rest = trimmed.slice(idx + CLOUDINARY_UPLOAD_MARKER.length);
  const segments = rest.split("/");
  const firstSegment = segments[0] || "";

  // Strip an existing auto-format/quality/width transformation segment if re-optimizing
  const hasTransformSegment =
    firstSegment.includes("f_auto") ||
    firstSegment.includes("q_auto") ||
    /^w_\d+/.test(firstSegment);
  const assetPath = hasTransformSegment ? segments.slice(1).join("/") : rest;

  const transforms = [`f_auto`, `q_${quality || "auto"}`];
  if (typeof width === "number" && Number.isFinite(width) && width > 0) {
    transforms.push(`w_${Math.round(width)}`, "c_limit");
  }

  return `${prefix}${transforms.join(",")}/${assetPath}`;
}

/**
 * Custom Next.js Image loader for Cloudinary URLs that serves responsive widths
 * directly from Cloudinary's CDN without proxying through Next.js.
 */
export function cloudinaryImageLoader({ src, width, quality }) {
  return optimizeCloudinaryUrl(src, {
    width,
    quality: quality || "auto",
  });
}
