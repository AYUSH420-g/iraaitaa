"use client";

import { useState } from "react";
import { Gem } from "lucide-react";
import OptimizedImage from "@/components/ui/OptimizedImage";
import { cn } from "@/utils/cn";

export default function ProductImage({
  src,
  alt,
  sizes,
  priority = false,
  className = "",
}) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={cn(
          "flex h-full w-full flex-col items-center justify-center gap-2 bg-bg-secondary text-muted",
          className
        )}
      >
        <Gem className="h-6 w-6 text-gold-text" aria-hidden="true" />
        <span className="text-[11px] uppercase tracking-[0.14em]">
          Image Unavailable
        </span>
      </div>
    );
  }

  return (
    <OptimizedImage
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      onError={() => setHasError(true)}
      className={cn("object-cover", className)}
    />
  );
}
