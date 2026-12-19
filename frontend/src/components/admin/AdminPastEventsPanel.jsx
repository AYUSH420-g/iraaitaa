"use client";

import { useState } from "react";
import { ImagePlus, MapPin, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { adminRequest } from "@/services/adminApi";
import { revalidateStorefrontPaths } from "@/app/admin/actions";

export const MAX_PAST_EVENT_LOCATIONS = 5;
export const MAX_PAST_EVENT_PHOTOS = 2;

const EMPTY_PAST_EVENT_FORM = {
  id: null,
  title: "",
  location: "",
  displayOrder: 1,
  images: [],
  isActive: true,
};

export default function AdminPastEventsPanel({
  pastEvents = [],
  onPastEventsChange,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_PAST_EVENT_FORM);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");

  const isLocationLimitReached = pastEvents.length >= MAX_PAST_EVENT_LOCATIONS;

  async function refreshList() {
    const res = await adminRequest("/api/admin/events/past");
    onPastEventsChange(res.data || []);
  }

  function openCreateModal() {
    if (isLocationLimitReached) {
      setError(
        `Maximum ${MAX_PAST_EVENT_LOCATIONS} locations reached. Delete an existing location to add a new one.`
      );
      return;
    }

    setError("");
    setModalError("");
    setForm({
      ...EMPTY_PAST_EVENT_FORM,
      displayOrder: pastEvents.length + 1,
    });
    setModalOpen(true);
  }

  function openEditModal(item) {
    setModalError("");
    setForm({
      id: item.id,
      title: item.title || "",
      location: item.location || "",
      displayOrder: Number(item.displayOrder ?? 1),
      images: (item.images || []).slice(0, MAX_PAST_EVENT_PHOTOS).map((img) => ({
        imageUrl: img.imageUrl,
        altText: img.altText || "",
      })),
      isActive: Boolean(item.isActive),
    });
    setModalOpen(true);
  }

  async function handleFileUpload(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;

    const remaining = MAX_PAST_EVENT_PHOTOS - form.images.length;
    if (remaining <= 0) {
      setModalError(
        `Maximum ${MAX_PAST_EVENT_PHOTOS} photos are allowed per location.`
      );
      return;
    }

    const selectedFiles = files.slice(0, remaining);
    if (files.length > remaining) {
      setModalError(
        `Only ${remaining} more photo${remaining === 1 ? "" : "s"} can be added (max ${MAX_PAST_EVENT_PHOTOS} per location). Uploading the first ${remaining}.`
      );
    } else {
      setModalError("");
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      for (const file of selectedFiles) {
        formData.append("images", file);
      }

      const uploadRes = await adminRequest("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const uploadedImages = (uploadRes.data?.images || []).map((img) => ({
        imageUrl: img.imageUrl,
        altText: "",
      }));

      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...uploadedImages].slice(
          0,
          MAX_PAST_EVENT_PHOTOS
        ),
      }));
    } catch (err) {
      setModalError(err.message || "Failed to upload photo.");
    } finally {
      setIsUploading(false);
    }
  }

  function handleRemoveImage(index) {
    setModalError("");
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== index),
    }));
  }

  function handleAltTextChange(index, value) {
    setForm((prev) => ({
      ...prev,
      images: prev.images.map((img, idx) =>
        idx === index ? { ...img, altText: value } : img
      ),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setModalError("");

    if (!form.title.trim() || !form.location.trim()) {
      setModalError("Event title and location are required.");
      return;
    }

    if (
      form.images.length < 1 ||
      form.images.length > MAX_PAST_EVENT_PHOTOS
    ) {
      setModalError(
        `Upload 1 to ${MAX_PAST_EVENT_PHOTOS} photos for this location.`
      );
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        location: form.location.trim(),
        displayOrder: Number(form.displayOrder) || 0,
        images: form.images.map((img) => ({
          imageUrl: img.imageUrl,
          altText: img.altText.trim() || null,
        })),
        isActive: Boolean(form.isActive),
      };

      const isEdit = Boolean(form.id);
      await adminRequest(
        isEdit
          ? `/api/admin/events/past/${form.id}`
          : "/api/admin/events/past",
        {
          method: isEdit ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        }
      );

      setModalOpen(false);
      await refreshList();
      await revalidateStorefrontPaths();
    } catch (err) {
      if (err.details?.length) {
        setModalError(
          err.details.map((d) => `${d.field}: ${d.message}`).join(" | ")
        );
      } else {
        setModalError(err.message || "Failed to save past event location.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleActive(item) {
    setBusyId(item.id);
    setError("");
    try {
      await adminRequest(`/api/admin/events/past/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      await refreshList();
      await revalidateStorefrontPaths();
    } catch (err) {
      setError(err.message || "Failed to update past event status.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    setError("");
    try {
      await adminRequest(`/api/admin/events/past/${deleteTarget.id}`, {
        method: "DELETE",
      });
      setDeleteTarget(null);
      await refreshList();
      await revalidateStorefrontPaths();
    } catch (err) {
      setError(err.message || "Failed to delete past event location.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-sans text-base font-semibold text-gray-900">
            Past Events Gallery ({pastEvents.length} / {MAX_PAST_EVENT_LOCATIONS} Locations)
          </h3>
          <p className="text-xs text-gray-500">
            Upload photos from past exhibitions with event title and location.
            Maximum {MAX_PAST_EVENT_LOCATIONS} locations and{" "}
            {MAX_PAST_EVENT_PHOTOS} photos per location.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          disabled={isLocationLimitReached}
          className="inline-flex h-9 items-center gap-1.5 bg-gray-900 px-4 text-xs font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-400"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>
            {isLocationLimitReached
              ? `Limit Reached (${MAX_PAST_EVENT_LOCATIONS}/${MAX_PAST_EVENT_LOCATIONS})`
              : "Add Past Event"}
          </span>
        </button>
      </div>

      {error ? (
        <div
          role="alert"
          className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      ) : null}

      {pastEvents.length === 0 ? (
        <div className="border border-gray-200 bg-white px-4 py-12 text-center text-sm text-gray-500">
          No past event locations uploaded yet. Click &ldquo;Add Past Event&rdquo;
          to upload up to {MAX_PAST_EVENT_PHOTOS} photos for a location.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {pastEvents.map((item) => {
            const isBusy = busyId === item.id;
            const photos = (item.images || []).slice(0, MAX_PAST_EVENT_PHOTOS);

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between border border-gray-200 bg-white p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-medium text-gray-600">
                        <MapPin className="h-3.5 w-3.5 text-gray-500" aria-hidden="true" />
                        <span>{item.location}</span>
                      </div>
                      <h4 className="mt-1 font-sans text-sm font-semibold text-gray-900">
                        {item.title}
                      </h4>
                    </div>

                    <span
                      className={`inline-block shrink-0 border px-2 py-0.5 text-xs font-medium ${
                        item.isActive
                          ? "border-green-200 bg-green-50 text-green-800"
                          : "border-gray-200 bg-gray-100 text-gray-700"
                      }`}
                    >
                      {item.isActive ? "Active" : "Hidden"}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    {photos.map((photo, idx) => (
                      <div
                        key={`${item.id}-thumb-${idx}`}
                        className="relative aspect-[4/3] overflow-hidden border border-gray-200 bg-gray-50"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photo.imageUrl}
                          alt={photo.altText || `${item.title} photo ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
                  <span className="text-xs text-gray-500">
                    {photos.length} / {MAX_PAST_EVENT_PHOTOS} photos
                  </span>

                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => openEditModal(item)}
                      className="inline-flex h-8 items-center gap-1 border border-gray-300 bg-white px-2.5 text-xs font-medium text-gray-800 hover:border-gray-900 disabled:opacity-50"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleActive(item)}
                      className="inline-flex h-8 items-center border border-gray-300 bg-white px-2.5 text-xs font-medium text-gray-800 hover:border-gray-900 disabled:opacity-50"
                    >
                      {item.isActive ? "Hide" : "Show"}
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setDeleteTarget(item)}
                      aria-label={`Delete ${item.title}`}
                      className="inline-flex h-8 items-center border border-red-200 bg-white px-2 text-xs text-red-700 hover:border-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create / Edit Past Event Modal */}
      {modalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="past-event-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto border border-gray-200 bg-white p-6">
            <div className="flex items-center justify-between border-b border-gray-200 pb-3">
              <h3
                id="past-event-modal-title"
                className="font-sans text-base font-semibold text-gray-900"
              >
                {form.id ? "Edit Past Event Location" : "Add Past Event Location"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="flex h-8 w-8 items-center justify-center text-gray-500 hover:text-gray-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {modalError ? (
              <div
                role="alert"
                className="mt-4 border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
              >
                {modalError}
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="past-event-title"
                  className="block text-xs font-medium text-gray-700"
                >
                  Event Title *
                </label>
                <input
                  id="past-event-title"
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="e.g. Diwali Fine Jewellery Pop-Up"
                  className="mt-1 h-10 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="past-event-location"
                    className="block text-xs font-medium text-gray-700"
                  >
                    Location *
                  </label>
                  <input
                    id="past-event-location"
                    type="text"
                    required
                    value={form.location}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, location: e.target.value }))
                    }
                    placeholder="e.g. Taj Skyline, Ahmedabad"
                    className="mt-1 h-10 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="past-event-order"
                    className="block text-xs font-medium text-gray-700"
                  >
                    Display Order
                  </label>
                  <input
                    id="past-event-order"
                    type="number"
                    min={0}
                    value={form.displayOrder}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        displayOrder: e.target.value,
                      }))
                    }
                    className="mt-1 h-10 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-700">
                    Event Photos ({form.images.length} / {MAX_PAST_EVENT_PHOTOS} max) *
                  </span>
                  {form.images.length < MAX_PAST_EVENT_PHOTOS ? (
                    <label className="inline-flex cursor-pointer items-center gap-1.5 border border-gray-900 bg-gray-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-gray-800">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {isUploading ? "Uploading..." : "Upload Photo"}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        multiple
                        disabled={isUploading}
                        onChange={handleFileUpload}
                        className="sr-only"
                      />
                    </label>
                  ) : (
                    <span className="text-xs font-medium text-amber-700">
                      Max {MAX_PAST_EVENT_PHOTOS} photos reached
                    </span>
                  )}
                </div>

                {form.images.length === 0 ? (
                  <label className="mt-2 flex cursor-pointer flex-col items-center justify-center border border-dashed border-gray-300 bg-gray-50 px-4 py-8 text-center hover:border-gray-900">
                    <ImagePlus
                      className="h-6 w-6 text-gray-400"
                      aria-hidden="true"
                    />
                    <span className="mt-2 text-xs font-medium text-gray-700">
                      {isUploading
                        ? "Uploading photo..."
                        : `Click to upload up to ${MAX_PAST_EVENT_PHOTOS} photos (JPEG, PNG, WebP, AVIF)`}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      multiple
                      disabled={isUploading}
                      onChange={handleFileUpload}
                      className="sr-only"
                    />
                  </label>
                ) : (
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {form.images.map((img, idx) => (
                      <div
                        key={`${img.imageUrl}-${idx}`}
                        className="border border-gray-200 bg-gray-50 p-2.5"
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-white">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={img.imageUrl}
                            alt={img.altText || `Photo ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            aria-label={`Remove photo ${idx + 1}`}
                            className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center bg-black/70 text-white hover:bg-red-600"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={img.altText}
                          onChange={(e) =>
                            handleAltTextChange(idx, e.target.value)
                          }
                          placeholder="Photo caption / alt text (optional)"
                          maxLength={255}
                          className="mt-2 h-8 w-full border border-gray-300 bg-white px-2 text-xs text-gray-900 focus:border-gray-900 focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-gray-800">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, isActive: e.target.checked }))
                  }
                  className="h-4 w-4 accent-gray-900"
                />
                <span>Visible on Customer Past Events Page</span>
              </label>

              <div className="flex justify-end gap-2.5 border-t border-gray-200 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-9 border border-gray-300 bg-white px-4 text-xs font-medium text-gray-800 hover:border-gray-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || isUploading}
                  className="h-9 bg-gray-900 px-4 text-xs font-medium text-white hover:bg-gray-800 disabled:opacity-50"
                >
                  {isSaving
                    ? "Saving..."
                    : form.id
                    ? "Update Past Event"
                    : "Save Past Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Delete Confirmation Dialog */}
      {deleteTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-past-event-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="w-full max-w-md border border-gray-200 bg-white p-6">
            <h3
              id="delete-past-event-title"
              className="font-sans text-base font-semibold text-gray-900"
            >
              Delete Past Event Location
            </h3>
            <p className="mt-2 text-sm text-gray-600">
              Are you sure you want to delete{" "}
              <strong className="text-gray-900">{deleteTarget.title}</strong> (
              {deleteTarget.location})? Its photos will be removed from the
              customer Past Events page.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={busyId === deleteTarget.id}
                className="h-9 border border-gray-300 bg-white px-4 text-xs font-medium text-gray-800 hover:border-gray-900"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={busyId === deleteTarget.id}
                className="h-9 bg-red-600 px-4 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {busyId === deleteTarget.id ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
