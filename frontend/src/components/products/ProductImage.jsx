"use client";

import { useState } from "react";
import Image from "next/image";
import { Gem } from "lucide-react";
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
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={typeof src === "string" && src.startsWith("/uploads/")}
      onError={() => setHasError(true)}
      className={cn("object-cover", className)}
    />
  );
}
