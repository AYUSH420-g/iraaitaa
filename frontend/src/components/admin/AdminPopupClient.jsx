"use client";

import { useState } from "react";
import { Check, ImageOff, Save, Trash2, Upload } from "lucide-react";
import { adminRequest } from "@/services/adminApi";
import { revalidateStorefrontPaths } from "@/app/admin/actions";

export default function AdminPopupClient({ initialPopup }) {
  const [imageUrl, setImageUrl] = useState(initialPopup?.imageUrl || "");
  const [isEnabled, setIsEnabled] = useState(
    initialPopup?.imageUrl ? Boolean(initialPopup?.isEnabled) : true
  );
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [previewBroken, setPreviewBroken] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function savePopup(nextUrl, nextEnabled, message) {
    setIsSaving(true);
    setError("");
    setSuccess("");
    try {
      const cleanUrl = nextUrl.trim();
      const res = await adminRequest("/api/admin/settings/popup", {
        method: "PATCH",
        body: JSON.stringify({
          imageUrl: cleanUrl,
          isEnabled: cleanUrl ? Boolean(nextEnabled) : false,
        }),
      });
      const saved = res.data?.welcomePopup || { isEnabled: false, imageUrl: "" };
      setImageUrl(saved.imageUrl || "");
      setIsEnabled(saved.imageUrl ? Boolean(saved.isEnabled) : true);
      setPreviewBroken(false);
      await revalidateStorefrontPaths();
      setSuccess(message);
    } catch (err) {
      if (err.details?.length) {
        setError(
          err.details.map((d) => `${d.field}: ${d.message}`).join(" | ")
        );
      } else {
        setError(err.message || "Failed to save popup settings.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function handleFileUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setIsUploading(true);
    setError("");
    setSuccess("");
    try {
      const fd = new FormData();
      fd.append("images", file);
      const res = await adminRequest("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const uploadedUrl = res.data?.images?.[0]?.imageUrl;
      if (uploadedUrl) {
        setImageUrl(uploadedUrl);
        setIsEnabled(true);
        setPreviewBroken(false);
        await savePopup(
          uploadedUrl,
          true,
          "Popup image uploaded and activated on the storefront."
        );
      }
    } catch (err) {
      setError(err.message || "Failed to upload popup image.");
    } finally {
      setIsUploading(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    await savePopup(imageUrl, isEnabled, "Popup settings saved successfully.");
  }

  async function handleClear() {
    await savePopup("", false, "Popup image removed and disabled.");
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-sans text-lg font-semibold text-gray-900">
          First-Visit Welcome Popup
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          Set an image URL (or upload an image) to display once when a visitor
          opens the website for the first time.
        </p>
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

      <form
        onSubmit={handleSubmit}
        className="max-w-2xl space-y-5 border border-gray-200 bg-white p-4 sm:p-6"
      >
        <div>
          <label
            htmlFor="popup-image-url"
            className="block text-xs font-medium text-gray-700"
          >
            Popup Image URL
          </label>
          <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
            <input
              id="popup-image-url"
              type="text"
              value={imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                setPreviewBroken(false);
                setSuccess("");
                setError("");
              }}
              placeholder="https://... or /uploads/..."
              className="h-10 w-full flex-1 border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
            />
            <label
              className={`inline-flex h-10 w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 border border-gray-300 bg-white px-3.5 text-xs font-medium text-gray-800 hover:border-gray-900 sm:w-auto ${
                isUploading || isSaving ? "pointer-events-none opacity-50" : ""
              }`}
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{isUploading ? "Uploading..." : "Upload Image"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                disabled={isUploading || isSaving}
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          </div>
          <p className="mt-1.5 text-xs text-gray-500">
            Paste a direct image URL (recommended on cloud hosting) or upload an
            image file.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 text-sm text-gray-800">
          <input
            type="checkbox"
            checked={isEnabled}
            onChange={(e) => setIsEnabled(e.target.checked)}
            className="h-4 w-4 accent-gray-900"
          />
          <span>Show popup on first visit</span>
        </label>

        {imageUrl.trim() ? (
          <div>
            <p className="mb-2 text-xs font-medium text-gray-700">Preview</p>
            <div className="relative inline-block max-w-full overflow-hidden border border-gray-200 bg-gray-100">
              {!previewBroken ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imageUrl.trim()}
                  alt="Popup preview"
                  onError={() => setPreviewBroken(true)}
                  className="max-h-72 w-auto object-contain"
                />
              ) : (
                <div className="flex h-40 w-64 flex-col items-center justify-center gap-1.5 text-gray-400">
                  <ImageOff className="h-6 w-6" aria-hidden="true" />
                  <span className="text-xs">Image preview unavailable</span>
                </div>
              )}
            </div>
          </div>
        ) : null}

        <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            disabled={isSaving || isUploading || !imageUrl.trim()}
            onClick={handleClear}
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 border border-red-200 bg-white px-4 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-40 sm:w-auto"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Remove Popup</span>
          </button>

          <button
            type="submit"
            disabled={isSaving || isUploading}
            className="inline-flex h-10 w-full items-center justify-center gap-2 bg-gray-900 px-5 text-xs font-medium text-white hover:bg-gray-800 disabled:opacity-50 sm:w-auto"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{isSaving ? "Saving..." : "Save Popup"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
