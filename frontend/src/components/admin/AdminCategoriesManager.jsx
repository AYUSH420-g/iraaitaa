"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Gem,
  GripVertical,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { adminRequest } from "@/services/adminApi";
import { revalidateStorefrontPaths } from "@/app/admin/actions";

function toSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

const EMPTY_FORM = {
  id: null,
  name: "",
  slug: "",
  image: "",
  imageAlt: "",
  description: "",
  displayOrder: 0,
  isActive: true,
  seoTitle: "",
  metaDescription: "",
};

export default function AdminCategoriesManager({ initialCategories = [] }) {
  const [categories, setCategories] = useState(initialCategories);
  const [page, setPage] = useState(1);
  const [orderDirty, setOrderDirty] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState(null);

  const PAGE_SIZE = 6;
  const totalPages = Math.max(1, Math.ceil(categories.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedCategories = categories.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");

  async function refreshList() {
    const res = await adminRequest("/api/admin/categories");
    setCategories(res.data || []);
    setOrderDirty(false);
  }

  function openCreateModal() {
    setForm({
      ...EMPTY_FORM,
      displayOrder: categories.length + 1,
    });
    setSlugTouched(false);
    setModalError("");
    setModalOpen(true);
  }

  function openEditModal(category) {
    setForm({
      id: category.id,
      name: category.name || "",
      slug: category.slug || "",
      image: category.image || "",
      imageAlt: category.imageAlt || "",
      description: category.description || "",
      displayOrder: category.displayOrder ?? 0,
      isActive: Boolean(category.isActive),
      seoTitle: category.seoTitle || "",
      metaDescription: category.metaDescription || "",
    });
    setSlugTouched(true);
    setModalError("");
    setModalOpen(true);
  }

  async function handleImageUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setIsUploading(true);
    setModalError("");
    try {
      const fd = new FormData();
      fd.append("images", file);
      const res = await adminRequest("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const uploaded = res.data?.images?.[0];
      if (uploaded?.imageUrl) {
        setForm((prev) => ({
          ...prev,
          image: uploaded.imageUrl,
          imageAlt: prev.imageAlt || prev.name,
        }));
      }
    } catch (err) {
      setModalError(err.message || "Failed to upload category image.");
    } finally {
      setIsUploading(false);
    }
  }

  async function handleFormSubmit(event) {
    event.preventDefault();
    setModalError("");

    if (!form.name.trim()) {
      setModalError("Category name is required.");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim() || toSlug(form.name),
        image: form.image.trim() || null,
        imageAlt: form.imageAlt.trim() || null,
        description: form.description.trim() || null,
        displayOrder: Number(form.displayOrder) || 0,
        isActive: Boolean(form.isActive),
        seoTitle: form.seoTitle.trim() || null,
        metaDescription: form.metaDescription.trim() || null,
      };

      if (form.id) {
        await adminRequest(`/api/admin/categories/${form.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await adminRequest("/api/admin/categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      setModalOpen(false);
      await revalidateStorefrontPaths();
      await refreshList();
    } catch (err) {
      setModalError(err.message || "Failed to save category.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleActive(category) {
    setBusyId(category.id);
    setError("");
    try {
      await adminRequest(`/api/admin/categories/${category.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !category.isActive }),
      });
      await revalidateStorefrontPaths();
      await refreshList();
    } catch (err) {
      setError(err.message || "Failed to update category status.");
    } finally {
      setBusyId(null);
    }
  }

  function moveRow(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= categories.length) return;
    const copy = [...categories];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setCategories(
      copy.map((item, idx) => ({ ...item, displayOrder: idx + 1 }))
    );
    setOrderDirty(true);
  }

  function handleNumericRankChange(id, rawValue) {
    const nextOrder = Math.max(0, Number(rawValue) || 0);
    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === id ? { ...cat, displayOrder: nextOrder } : cat
      )
    );
    setOrderDirty(true);
  }

  function handleDrop(targetIndex) {
    if (draggedIndex === null || draggedIndex === targetIndex) {
      setDraggedIndex(null);
      return;
    }
    const copy = [...categories];
    const [moved] = copy.splice(draggedIndex, 1);
    copy.splice(targetIndex, 0, moved);
    setCategories(
      copy.map((item, idx) => ({ ...item, displayOrder: idx + 1 }))
    );
    setDraggedIndex(null);
    setOrderDirty(true);
  }

  async function handleSaveRanking() {
    setIsSaving(true);
    setError("");
    try {
      const sorted = [...categories].sort(
        (a, b) => Number(a.displayOrder) - Number(b.displayOrder)
      );
      await adminRequest("/api/admin/categories/reorder", {
        method: "PATCH",
        body: JSON.stringify({
          items: sorted.map((cat) => ({
            id: cat.id,
            displayOrder: Number(cat.displayOrder) || 0,
          })),
        }),
      });
      await revalidateStorefrontPaths();
      await refreshList();
    } catch (err) {
      setError(err.message || "Failed to save category ranking.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    setError("");
    try {
      await adminRequest(`/api/admin/categories/${deleteTarget.id}`, {
        method: "DELETE",
      });
      setDeleteTarget(null);
      await revalidateStorefrontPaths();
      await refreshList();
    } catch (err) {
      setError(err.message || "Unable to delete category.");
      setDeleteTarget(null);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-sans text-lg font-semibold text-gray-900">
          Categories
        </h2>
        <div className="flex flex-wrap items-center gap-2.5">
          {orderDirty ? (
            <button
              type="button"
              disabled={isSaving}
              onClick={handleSaveRanking}
              className="inline-flex h-9 items-center border border-gray-900 bg-white px-4 text-xs font-medium text-gray-900 hover:bg-gray-50 disabled:opacity-50"
            >
              {isSaving ? "Saving Order..." : "Save Ranking"}
            </button>
          ) : null}

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex h-9 items-center gap-1.5 bg-gray-900 px-4 text-xs font-medium text-white hover:bg-gray-800"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Category</span>
          </button>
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

      <div className="overflow-x-auto border border-gray-200 bg-white">
        <table className="w-full divide-y divide-gray-200 text-left text-sm">
          <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-600">
            <tr>
              <th className="px-3 py-3">Rank</th>
              <th className="px-3 py-3">Image</th>
              <th className="px-3 py-3">Name</th>
              <th className="px-3 py-3">Slug</th>
              <th className="px-3 py-3">Subcategories</th>
              <th className="px-3 py-3">Products</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {categories.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-3 py-10 text-center text-gray-500">
                  No categories found.
                </td>
              </tr>
            ) : (
              paginatedCategories.map((cat, localIndex) => {
                const index = startIndex + localIndex;
                return (
                <tr
                  key={cat.id}
                  draggable
                  onDragStart={() => setDraggedIndex(index)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDrop(index)}
                  className={`hover:bg-gray-50/70 ${
                    draggedIndex === index ? "bg-gray-100" : ""
                  }`}
                >
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <GripVertical
                        className="h-4 w-4 cursor-grab text-gray-400"
                        aria-hidden="true"
                      />
                      <input
                        type="number"
                        min="0"
                        aria-label={`Rank for ${cat.name}`}
                        value={cat.displayOrder}
                        onChange={(e) =>
                          handleNumericRankChange(cat.id, e.target.value)
                        }
                        className="h-8 w-14 border border-gray-300 px-2 text-xs text-gray-900 focus:border-gray-900 focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => moveRow(index, -1)}
                        aria-label={`Move ${cat.name} up`}
                        className="flex h-7 w-7 items-center justify-center border border-gray-300 text-gray-700 hover:border-gray-900 disabled:opacity-40"
                      >
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={index === categories.length - 1}
                        onClick={() => moveRow(index, 1)}
                        aria-label={`Move ${cat.name} down`}
                        className="flex h-7 w-7 items-center justify-center border border-gray-300 text-gray-700 hover:border-gray-900 disabled:opacity-40"
                      >
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>

                  <td className="px-3 py-2.5">
                    <div className="flex h-10 w-10 items-center justify-center overflow-hidden border border-gray-200 bg-gray-100">
                      {cat.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={cat.image}
                          alt={cat.imageAlt || cat.name}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Gem className="h-4 w-4 text-gray-400" aria-hidden="true" />
                      )}
                    </div>
                  </td>

                  <td className="px-3 py-2.5 font-medium text-gray-900">
                    {cat.name}
                  </td>

                  <td className="px-3 py-2.5 font-mono text-xs text-gray-600">
                    {cat.slug}
                  </td>

                  <td className="px-3 py-2.5 text-gray-700">
                    {cat._count?.subcategories ?? 0}
                  </td>

                  <td className="px-3 py-2.5 text-gray-700">
                    {cat._count?.products ?? 0}
                  </td>

                  <td className="px-3 py-2.5 whitespace-nowrap">
                    <span
                      className={`inline-block border px-2 py-0.5 text-xs font-medium ${
                        cat.isActive
                          ? "border-green-200 bg-green-50 text-green-800"
                          : "border-gray-200 bg-gray-100 text-gray-700"
                      }`}
                    >
                      {cat.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(cat)}
                        className="inline-flex h-8 items-center gap-1 border border-gray-300 bg-white px-2 text-xs font-medium text-gray-800 hover:border-gray-900"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        disabled={busyId === cat.id}
                        onClick={() => handleToggleActive(cat)}
                        className="inline-flex h-8 items-center border border-gray-300 bg-white px-2 text-xs font-medium text-gray-800 hover:border-gray-900 disabled:opacity-50"
                      >
                        {cat.isActive ? "Deactivate" : "Activate"}
                      </button>

                      <button
                        type="button"
                        disabled={busyId === cat.id}
                        onClick={() => setDeleteTarget(cat)}
                        aria-label={`Delete ${cat.name}`}
                        className="inline-flex h-8 items-center border border-red-200 bg-white px-2 text-xs text-red-700 hover:bg-red-50 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border border-gray-200 bg-white px-4 py-3 text-xs text-gray-600">
          <span>
            Showing {startIndex + 1}–
            {Math.min(startIndex + PAGE_SIZE, categories.length)} of{" "}
            {categories.length} categories
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="border border-gray-300 bg-white px-3 py-1.5 font-medium text-gray-800 hover:border-gray-900 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="font-medium text-gray-800">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="border border-gray-300 bg-white px-3 py-1.5 font-medium text-gray-800 hover:border-gray-900 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      ) : null}

      {/* Add / Edit Category Modal */}
      {modalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="category-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto border border-gray-200 bg-white p-6">
            <div className="flex items-center justify-between border-b border-gray-200 pb-3">
              <h3
                id="category-modal-title"
                className="font-sans text-base font-semibold text-gray-900"
              >
                {form.id ? "Edit Category" : "Add Category"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="flex h-8 w-8 items-center justify-center text-gray-600 hover:bg-gray-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="mt-4 space-y-4">
              {modalError ? (
                <div
                  role="alert"
                  className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
                >
                  {modalError}
                </div>
              ) : null}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="cat-name"
                    className="block text-xs font-medium text-gray-700"
                  >
                    Category Name *
                  </label>
                  <input
                    id="cat-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => {
                      const nextName = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        name: nextName,
                        slug: slugTouched ? prev.slug : toSlug(nextName),
                      }));
                    }}
                    className="mt-1 h-9 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cat-slug"
                    className="block text-xs font-medium text-gray-700"
                  >
                    Category Slug *
                  </label>
                  <input
                    id="cat-slug"
                    type="text"
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setForm((prev) => ({ ...prev, slug: e.target.value }));
                    }}
                    className="mt-1 h-9 w-full border border-gray-300 px-3 font-mono text-xs text-gray-900 focus:border-gray-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="cat-image"
                    className="block text-xs font-medium text-gray-700"
                  >
                    Category Image URL (optional)
                  </label>
                  <div className="mt-1 flex gap-2">
                    <input
                      id="cat-image"
                      type="text"
                      value={form.image}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, image: e.target.value }))
                      }
                      placeholder="/uploads/... or /images/..."
                      className="h-9 flex-1 border border-gray-300 px-3 text-xs text-gray-900 focus:border-gray-900 focus:outline-none"
                    />
                    <label className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 border border-gray-300 px-2.5 text-xs font-medium text-gray-800 hover:border-gray-900">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isUploading ? "..." : "Upload"}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        disabled={isUploading}
                        onChange={handleImageUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="cat-image-alt"
                    className="block text-xs font-medium text-gray-700"
                  >
                    Image Alt Text
                  </label>
                  <input
                    id="cat-image-alt"
                    type="text"
                    value={form.imageAlt}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, imageAlt: e.target.value }))
                    }
                    className="mt-1 h-9 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="cat-desc"
                  className="block text-xs font-medium text-gray-700"
                >
                  Description
                </label>
                <textarea
                  id="cat-desc"
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className="mt-1 w-full border border-gray-300 p-2.5 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="cat-order"
                    className="block text-xs font-medium text-gray-700"
                  >
                    Display Order / Rank
                  </label>
                  <input
                    id="cat-order"
                    type="number"
                    min="0"
                    value={form.displayOrder}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        displayOrder: e.target.value,
                      }))
                    }
                    className="mt-1 h-9 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
                  />
                </div>

                <div className="flex items-end pb-1.5">
                  <label className="inline-flex items-center gap-2 text-sm text-gray-800">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          isActive: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-gray-900"
                    />
                    <span>Active</span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="cat-seo-title"
                    className="block text-xs font-medium text-gray-700"
                  >
                    SEO Title
                  </label>
                  <input
                    id="cat-seo-title"
                    type="text"
                    value={form.seoTitle}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, seoTitle: e.target.value }))
                    }
                    className="mt-1 h-9 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cat-meta-desc"
                    className="block text-xs font-medium text-gray-700"
                  >
                    Meta Description
                  </label>
                  <input
                    id="cat-meta-desc"
                    type="text"
                    value={form.metaDescription}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        metaDescription: e.target.value,
                      }))
                    }
                    className="mt-1 h-9 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
                  />
                </div>
              </div>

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
                    ? "Update Category"
                    : "Save Category"}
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
          aria-labelledby="delete-category-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="w-full max-w-md border border-gray-200 bg-white p-6">
            <h3
              id="delete-category-title"
              className="font-sans text-base font-semibold text-gray-900"
            >
              Delete Category
            </h3>
            <p className="mt-2 text-sm text-gray-600">
              Are you sure you want to delete{" "}
              <strong className="text-gray-900">{deleteTarget.name}</strong>?
              Categories containing products or subcategories cannot be deleted.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="h-9 border border-gray-300 bg-white px-4 text-xs font-medium text-gray-800 hover:border-gray-900"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === deleteTarget.id}
                onClick={handleConfirmDelete}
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
