"use client";

import { useState } from "react";
import { Check, ImageOff, RotateCcw, Save, Upload } from "lucide-react";
import {
  DEFAULT_HERO_IMAGES,
  normalizeHeroImages,
} from "@/config/heroDefaults";
import { adminRequest } from "@/services/adminApi";
import { revalidateStorefrontPaths } from "@/app/admin/actions";

export default function AdminHomeBannersClient({ initialHeroImages }) {
  const [slides, setSlides] = useState(() =>
    normalizeHeroImages(initialHeroImages)
  );
  const [uploadingIndex, setUploadingIndex] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [brokenImages, setBrokenImages] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function persistSlides(nextSlides, successMessage) {
    setIsSaving(true);
    setError("");
    setSuccess("");
    try {
      const payload = {
        heroImages: nextSlides.map((slide, idx) => ({
          imageUrl: slide.imageUrl.trim() || DEFAULT_HERO_IMAGES[idx].imageUrl,
          altText: slide.altText.trim(),
        })),
      };

      const res = await adminRequest("/api/admin/settings/hero-images", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });

      const saved = normalizeHeroImages(res.data?.heroImages);
      setSlides(saved);
      setBrokenImages({});
      await revalidateStorefrontPaths();
      setSuccess(successMessage);
    } catch (err) {
      if (err.details?.length) {
        setError(
          err.details.map((d) => `${d.field}: ${d.message}`).join(" | ")
        );
      } else {
        setError(err.message || "Failed to save homepage banner images.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function handleFileUpload(index, event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploadingIndex(index);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("images", file);

      const uploadRes = await adminRequest("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const uploadedUrl = uploadRes.data?.images?.[0]?.imageUrl;
      if (!uploadedUrl) {
        throw new Error("Upload succeeded but did not return an image URL.");
      }

      const nextSlides = slides.map((slide, idx) =>
        idx === index ? { ...slide, imageUrl: uploadedUrl } : slide
      );
      setSlides(nextSlides);
      setBrokenImages((prev) => ({ ...prev, [index]: false }));

      await persistSlides(
        nextSlides,
        `Slide ${index + 1} uploaded and updated on the homepage.`
      );
    } catch (err) {
      setError(err.message || `Failed to upload Slide ${index + 1} image.`);
    } finally {
      setUploadingIndex(null);
    }
  }

  function handleFieldChange(index, field, value) {
    setSuccess("");
    setError("");
    setSlides((prev) =>
      prev.map((slide, idx) =>
        idx === index ? { ...slide, [field]: value } : slide
      )
    );
    if (field === "imageUrl") {
      setBrokenImages((prev) => ({ ...prev, [index]: false }));
    }
  }

  function handleResetSlot(index) {
    setSuccess("");
    setError("");
    setSlides((prev) =>
      prev.map((slide, idx) =>
        idx === index ? { ...DEFAULT_HERO_IMAGES[idx] } : slide
      )
    );
    setBrokenImages((prev) => ({ ...prev, [index]: false }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    await persistSlides(slides, "Homepage slider images saved successfully.");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-sans text-lg font-semibold text-gray-900">
            Home Page Banner Slider (3 Images)
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Upload or paste image links for the 3 homepage hero banners. They
            automatically swipe left every 2.5 seconds on the storefront.
          </p>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      ) : null}

      {success ? (
        <div className="flex items-center gap-2 border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{success}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {slides.map((slide, index) => {
            const isUploading = uploadingIndex === index;
            const isBroken = Boolean(brokenImages[index]);

            return (
              <div
                key={index}
                className="flex flex-col border border-gray-200 bg-white p-5"
              >
                <div className="flex items-center justify-between gap-2 pb-3">
                  <span className="text-sm font-semibold text-gray-900">
                    Banner Image {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleResetSlot(index)}
                    disabled={isSaving || isUploading}
                    className="inline-flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-gray-900 disabled:opacity-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset Default</span>
                  </button>
                </div>

                {/* Live Image Preview */}
                <div className="relative aspect-[16/10] w-full overflow-hidden border border-gray-200 bg-gray-100">
                  {slide.imageUrl && !isBroken ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={slide.imageUrl}
                      alt={slide.altText || `Homepage banner ${index + 1}`}
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [index]: true }))
                      }
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-gray-400">
                      <ImageOff className="h-6 w-6" aria-hidden="true" />
                      <span className="text-xs">Preview unavailable</span>
                    </div>
                  )}
                </div>

                {/* Upload Button */}
                <div className="mt-4">
                  <label
                    className={`flex h-10 w-full cursor-pointer items-center justify-center gap-2 border border-gray-900 bg-gray-900 px-4 text-xs font-medium text-white transition-colors hover:bg-gray-800 ${
                      isUploading || isSaving ? "pointer-events-none opacity-60" : ""
                    }`}
                  >
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {isUploading
                        ? "Uploading..."
                        : `Upload Image ${index + 1}`}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      disabled={isUploading || isSaving}
                      onChange={(e) => handleFileUpload(index, e)}
                      className="sr-only"
                    />
                  </label>
                </div>

                {/* Image Link / URL Input */}
                <div className="mt-4 space-y-1.5">
                  <label
                    htmlFor={`banner-url-${index}`}
                    className="block text-xs font-medium text-gray-700"
                  >
                    Image Link / URL
                  </label>
                  <input
                    id={`banner-url-${index}`}
                    type="text"
                    required
                    value={slide.imageUrl}
                    onChange={(e) =>
                      handleFieldChange(index, "imageUrl", e.target.value)
                    }
                    placeholder="/uploads/... or https://..."
                    className="h-9 w-full border border-gray-300 px-3 text-xs text-gray-900 focus:border-gray-900 focus:outline-none"
                  />
                </div>

                {/* Alt Text Input */}
                <div className="mt-3 space-y-1.5">
                  <label
                    htmlFor={`banner-alt-${index}`}
                    className="block text-xs font-medium text-gray-700"
                  >
                    Image Alt Text (Optional)
                  </label>
                  <input
                    id={`banner-alt-${index}`}
                    type="text"
                    maxLength={255}
                    value={slide.altText}
                    onChange={(e) =>
                      handleFieldChange(index, "altText", e.target.value)
                    }
                    placeholder="Describe this jewellery banner"
                    className="h-9 w-full border border-gray-300 px-3 text-xs text-gray-900 focus:border-gray-900 focus:outline-none"
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border border-gray-200 bg-white px-5 py-4">
          <p className="text-xs text-gray-600">
            Uploading a file saves automatically. Click &ldquo;Save Banner
            Changes&rdquo; after editing image links, alt text, or resetting to
            defaults.
          </p>
          <button
            type="submit"
            disabled={isSaving || uploadingIndex !== null}
            className="inline-flex h-10 items-center gap-2 bg-gray-900 px-5 text-xs font-medium text-white transition-colors hover:bg-gray-800 disabled:opacity-50"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>
              {isSaving ? "Saving..." : "Save Banner Changes"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
