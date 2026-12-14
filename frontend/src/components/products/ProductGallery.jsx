"use client";

import { useEffect, useState } from "react";
import { ZoomIn, X, ChevronLeft, ChevronRight } from "lucide-react";
import ProductImage from "@/components/products/ProductImage";

export default function ProductGallery({ images = [], productName }) {
  const safeImages = images.length
    ? images
    : [{ url: "", alt: productName }];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const activeImage = safeImages[selectedIndex] || safeImages[0];

  useEffect(() => {
    if (!zoomOpen) return undefined;
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setZoomOpen(false);
      } else if (event.key === "ArrowRight") {
        setSelectedIndex((prev) => (prev + 1) % safeImages.length);
      } else if (event.key === "ArrowLeft") {
        setSelectedIndex(
          (prev) => (prev - 1 + safeImages.length) % safeImages.length
        );
      }
    }
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [zoomOpen, safeImages.length]);

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="relative aspect-[4/5] w-full overflow-hidden border border-border-subtle bg-bg-secondary sm:aspect-square">
        <ProductImage
          src={activeImage.url}
          alt={activeImage.alt || productName}
          sizes="(max-width: 767px) 100vw, (max-width: 1279px) 45vw, 480px"
          priority
        />

        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label="Open full-size image viewer"
          className="absolute right-3.5 bottom-3.5 inline-flex h-10 items-center gap-1.5 border border-border-strong bg-surface/95 px-3 text-xs font-medium uppercase tracking-[0.12em] text-ink transition-colors hover:border-ink"
        >
          <ZoomIn className="h-4 w-4" aria-hidden="true" />
          Zoom
        </button>
      </div>

      {safeImages.length > 1 ? (
        <div
          className="grid grid-cols-4 gap-3 sm:grid-cols-5"
          role="list"
          aria-label="Product image thumbnails"
        >
          {safeImages.map((img, index) => {
            const isSelected = index === selectedIndex;
            return (
              <button
                key={`${img.url}-${index}`}
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`View image ${index + 1} of ${safeImages.length}`}
                aria-pressed={isSelected}
                className={`relative aspect-square overflow-hidden border transition-colors ${
                  isSelected
                    ? "border-ink ring-1 ring-ink"
                    : "border-border-subtle opacity-75 hover:opacity-100"
                }`}
              >
                <ProductImage
                  src={img.url}
                  alt={img.alt || `${productName} thumbnail ${index + 1}`}
                  sizes="120px"
                />
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Accessible Lightbox Viewer */}
      {zoomOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${productName} image viewer`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 p-4 sm:p-8"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close image viewer"
            className="absolute top-4 right-4 z-20 flex h-11 w-11 items-center justify-center border border-surface/30 bg-ink text-surface hover:bg-surface hover:text-ink"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          {safeImages.length > 1 ? (
            <>
              <button
                type="button"
                onClick={() =>
                  setSelectedIndex(
                    (prev) => (prev - 1 + safeImages.length) % safeImages.length
                  )
                }
                aria-label="Previous image"
                className="absolute left-4 z-20 flex h-11 w-11 items-center justify-center border border-surface/30 bg-ink text-surface hover:bg-surface hover:text-ink"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setSelectedIndex((prev) => (prev + 1) % safeImages.length)
                }
                aria-label="Next image"
                className="absolute right-4 z-20 flex h-11 w-11 items-center justify-center border border-surface/30 bg-ink text-surface hover:bg-surface hover:text-ink"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </>
          ) : null}

          <div className="relative h-full max-h-[85vh] w-full max-w-2xl overflow-hidden bg-bg-secondary">
            <ProductImage
              src={activeImage.url}
              alt={activeImage.alt || productName}
              sizes="90vw"
              className="object-contain"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
