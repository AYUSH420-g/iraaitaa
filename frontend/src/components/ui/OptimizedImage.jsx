"use client";

import Image from "next/image";
import { cloudinaryImageLoader, isCloudinaryUrl } from "@/utils/imageUrl";

/**
 * Wrapper around next/image that serves Cloudinary URLs directly from Cloudinary CDN
 * with automatic format/quality/width transformations, while keeping Next.js optimization
 * for local /images/* assets and safe unoptimized fallback for other external URLs.
 */
export default function OptimizedImage({
  src,
  alt,
  priority = false,
  fetchPriority,
  loading,
  ...props
}) {
  const isCloudinary = isCloudinaryUrl(src);
  const isLocalStatic = typeof src === "string" && src.startsWith("/images/");
  const resolvedFetchPriority =
    fetchPriority || (priority ? "high" : undefined);
  const resolvedLoading = loading || (priority ? "eager" : undefined);

  if (isCloudinary) {
    return (
      <Image
        src={src}
        alt={alt}
        loader={cloudinaryImageLoader}
        crossOrigin="anonymous"
        priority={priority}
        fetchPriority={resolvedFetchPriority}
        loading={resolvedLoading}
        {...props}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      unoptimized={!isLocalStatic}
      priority={priority}
      fetchPriority={resolvedFetchPriority}
      loading={resolvedLoading}
      {...props}
    />
  );
}
