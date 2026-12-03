"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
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

const EMPTY_SUB_FORM = {
  id: null,
  categoryId: "",
  name: "",
  slug: "",
  image: "",
  description: "",
  displayOrder: 0,
  isActive: true,
  seoTitle: "",
  metaDescription: "",
};

export default function AdminSubcategoriesManager({
  initialSubcategories = [],
  categories = [],
}) {
  const [subcategories, setSubcategories] = useState(initialSubcategories);
  const [filterCategoryId, setFilterCategoryId] = useState("");
  const [page, setPage] = useState(1);
  const [orderDirty, setOrderDirty] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_SUB_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [reassignToId, setReassignToId] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");

  const visibleSubcategories = filterCategoryId
    ? subcategories.filter(
        (sub) => String(sub.categoryId) === String(filterCategoryId)
      )
    : subcategories;

  const PAGE_SIZE = 6;
  const totalPages = Math.max(
    1,
    Math.ceil(visibleSubcategories.length / PAGE_SIZE)
  );
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedSubcategories = visibleSubcategories.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  async function refreshList() {
    const res = await adminRequest("/api/admin/subcategories");
    setSubcategories(res.data || []);
    setOrderDirty(false);
  }

  function openCreateModal() {
    setForm({
      ...EMPTY_SUB_FORM,
      categoryId: filterCategoryId || (categories[0]?.id ? String(categories[0].id) : ""),
      displayOrder: visibleSubcategories.length + 1,
    });
    setSlugTouched(false);
    setModalError("");
    setModalOpen(true);
  }

  function openEditModal(sub) {
    setForm({
      id: sub.id,
      categoryId: String(sub.categoryId),
      name: sub.name || "",
      slug: sub.slug || "",
      image: sub.image || "",
      description: sub.description || "",
      displayOrder: sub.displayOrder ?? 0,
      isActive: Boolean(sub.isActive),
      seoTitle: sub.seoTitle || "",
      metaDescription: sub.metaDescription || "",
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
        setForm((prev) => ({ ...prev, image: uploaded.imageUrl }));
      }
    } catch (err) {
      setModalError(err.message || "Failed to upload subcategory image.");
    } finally {
      setIsUploading(false);
    }
  }

  async function handleFormSubmit(event) {
    event.preventDefault();
    setModalError("");

    if (!form.categoryId || !form.name.trim()) {
      setModalError("Parent category and subcategory name are required.");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        categoryId: String(form.categoryId),
        name: form.name.trim(),
        slug: form.slug.trim() || toSlug(form.name),
        image: form.image.trim() || null,
        description: form.description.trim() || null,
        displayOrder: Number(form.displayOrder) || 0,
        isActive: Boolean(form.isActive),
        seoTitle: form.seoTitle.trim() || null,
        metaDescription: form.metaDescription.trim() || null,
      };

      if (form.id) {
        await adminRequest(`/api/admin/subcategories/${form.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await adminRequest("/api/admin/subcategories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      setModalOpen(false);
      await revalidateStorefrontPaths();
      await refreshList();
    } catch (err) {
      setModalError(err.message || "Failed to save subcategory.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleActive(sub) {
    setBusyId(sub.id);
    setError("");
    try {
      await adminRequest(`/api/admin/subcategories/${sub.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !sub.isActive }),
      });
      await revalidateStorefrontPaths();
      await refreshList();
    } catch (err) {
      setError(err.message || "Failed to update subcategory status.");
    } finally {
      setBusyId(null);
    }
  }

  function applyReorder(nextVisibleList) {
    const updatedMap = new Map(
      nextVisibleList.map((item, idx) => [item.id, idx + 1])
    );
    setSubcategories((prev) => {
      const updated = prev.map((item) =>
        updatedMap.has(item.id)
          ? { ...item, displayOrder: updatedMap.get(item.id) }
          : item
      );
      return [...updated].sort((a, b) => a.displayOrder - b.displayOrder);
    });
    setOrderDirty(true);
  }

  function moveRow(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= visibleSubcategories.length) return;
    const copy = [...visibleSubcategories];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    applyReorder(copy);
  }

  function handleNumericRankChange(id, rawValue) {
    const nextOrder = Math.max(0, Number(rawValue) || 0);
    setSubcategories((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, displayOrder: nextOrder } : item
      )
    );
    setOrderDirty(true);
  }

  function handleDrop(targetIndex) {
    if (draggedIndex === null || draggedIndex === targetIndex) {
      setDraggedIndex(null);
      return;
    }
    const copy = [...visibleSubcategories];
    const [moved] = copy.splice(draggedIndex, 1);
    copy.splice(targetIndex, 0, moved);
    setDraggedIndex(null);
    applyReorder(copy);
  }

  async function handleSaveRanking() {
    setIsSaving(true);
    setError("");
    try {
      await adminRequest("/api/admin/subcategories/reorder", {
        method: "PATCH",
        body: JSON.stringify({
          items: visibleSubcategories.map((sub) => ({
            id: sub.id,
            displayOrder: Number(sub.displayOrder) || 0,
          })),
        }),
      });
      await revalidateStorefrontPaths();
      await refreshList();
    } catch (err) {
      setError(err.message || "Failed to save subcategory ranking.");
    } finally {
      setIsSaving(false);
    }
  }

  function openDeleteDialog(sub) {
    setDeleteTarget(sub);
    setReassignToId("");
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const productCount = deleteTarget._count?.products ?? 0;
    if (productCount > 0 && !reassignToId) {
      return;
    }

    setBusyId(deleteTarget.id);
    setError("");
    try {
      await adminRequest(`/api/admin/subcategories/${deleteTarget.id}`, {
        method: "DELETE",
        body: JSON.stringify(
          reassignToId
            ? { reassignToSubcategoryId: String(reassignToId) }
            : {}
        ),
      });
      setDeleteTarget(null);
      setReassignToId("");
      await revalidateStorefrontPaths();
      await refreshList();
    } catch (err) {
      setError(err.message || "Unable to delete subcategory.");
      setDeleteTarget(null);
    } finally {
      setBusyId(null);
    }
  }

  const reassignmentOptions = deleteTarget
    ? subcategories.filter((s) => s.id !== deleteTarget.id)
    : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-sans text-lg font-semibold text-gray-900">
          Subcategories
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
            <span>Add Subcategory</span>
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-3 border border-gray-200 bg-white p-4">
        <label
          htmlFor="sub-filter-cat"
          className="text-xs font-medium uppercase tracking-wide text-gray-600"
        >
          Filter by Parent Category:
        </label>
        <select
          id="sub-filter-cat"
          value={filterCategoryId}
          onChange={(e) => setFilterCategoryId(e.target.value)}
          className="h-9 border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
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
              <th className="px-3 py-3">Name</th>
              <th className="px-3 py-3">Slug</th>
              <th className="px-3 py-3">Parent Category</th>
              <th className="px-3 py-3">Products</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {visibleSubcategories.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-3 py-10 text-center text-gray-500">
                  No subcategories found.
                </td>
              </tr>
            ) : (
              paginatedSubcategories.map((sub, localIndex) => {
                const index = startIndex + localIndex;
                return (
                <tr
                  key={sub.id}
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
                        aria-label={`Rank for ${sub.name}`}
                        value={sub.displayOrder}
                        onChange={(e) =>
                          handleNumericRankChange(sub.id, e.target.value)
                        }
                        className="h-8 w-14 border border-gray-300 px-2 text-xs text-gray-900 focus:border-gray-900 focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => moveRow(index, -1)}
                        aria-label={`Move ${sub.name} up`}
                        className="flex h-7 w-7 items-center justify-center border border-gray-300 text-gray-700 hover:border-gray-900 disabled:opacity-40"
                      >
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={index === visibleSubcategories.length - 1}
                        onClick={() => moveRow(index, 1)}
                        aria-label={`Move ${sub.name} down`}
                        className="flex h-7 w-7 items-center justify-center border border-gray-300 text-gray-700 hover:border-gray-900 disabled:opacity-40"
                      >
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>

                  <td className="px-3 py-2.5 font-medium text-gray-900">
                    {sub.name}
                  </td>

                  <td className="px-3 py-2.5 font-mono text-xs text-gray-600">
                    {sub.slug}
                  </td>

                  <td className="px-3 py-2.5 text-gray-700">
                    {sub.category?.name || "—"}
                  </td>

                  <td className="px-3 py-2.5 text-gray-700">
                    {sub._count?.products ?? 0}
                  </td>

                  <td className="px-3 py-2.5 whitespace-nowrap">
                    <span
                      className={`inline-block border px-2 py-0.5 text-xs font-medium ${
                        sub.isActive
                          ? "border-green-200 bg-green-50 text-green-800"
                          : "border-gray-200 bg-gray-100 text-gray-700"
                      }`}
                    >
                      {sub.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(sub)}
                        className="inline-flex h-8 items-center gap-1 border border-gray-300 bg-white px-2 text-xs font-medium text-gray-800 hover:border-gray-900"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        disabled={busyId === sub.id}
                        onClick={() => handleToggleActive(sub)}
                        className="inline-flex h-8 items-center border border-gray-300 bg-white px-2 text-xs font-medium text-gray-800 hover:border-gray-900 disabled:opacity-50"
                      >
                        {sub.isActive ? "Deactivate" : "Activate"}
                      </button>

                      <button
                        type="button"
                        disabled={busyId === sub.id}
                        onClick={() => openDeleteDialog(sub)}
                        aria-label={`Delete ${sub.name}`}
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
            {Math.min(startIndex + PAGE_SIZE, visibleSubcategories.length)} of{" "}
            {visibleSubcategories.length} subcategories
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

      {/* Add / Edit Subcategory Modal */}
      {modalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="subcategory-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto border border-gray-200 bg-white p-6">
            <div className="flex items-center justify-between border-b border-gray-200 pb-3">
              <h3
                id="subcategory-modal-title"
                className="font-sans text-base font-semibold text-gray-900"
              >
                {form.id ? "Edit Subcategory" : "Add Subcategory"}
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

              <div>
                <label
                  htmlFor="sub-parent-cat"
                  className="block text-xs font-medium text-gray-700"
                >
                  Parent Category *
                </label>
                <select
                  id="sub-parent-cat"
                  required
                  value={form.categoryId}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, categoryId: e.target.value }))
                  }
                  className="mt-1 h-9 w-full border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="sub-name"
                    className="block text-xs font-medium text-gray-700"
                  >
                    Subcategory Name *
                  </label>
                  <input
                    id="sub-name"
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
                    htmlFor="sub-slug"
                    className="block text-xs font-medium text-gray-700"
                  >
                    Subcategory Slug *
                  </label>
                  <input
                    id="sub-slug"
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

              <div>
                <label
                  htmlFor="sub-image"
                  className="block text-xs font-medium text-gray-700"
                >
                  Subcategory Image (optional)
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    id="sub-image"
                    type="text"
                    value={form.image}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, image: e.target.value }))
                    }
                    placeholder="Optional image URL"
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
                  htmlFor="sub-desc"
                  className="block text-xs font-medium text-gray-700"
                >
                  Description
                </label>
                <textarea
                  id="sub-desc"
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
                    htmlFor="sub-order"
                    className="block text-xs font-medium text-gray-700"
                  >
                    Display Order / Rank
                  </label>
                  <input
                    id="sub-order"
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
                    htmlFor="sub-seo-title"
                    className="block text-xs font-medium text-gray-700"
                  >
                    SEO Title
                  </label>
                  <input
                    id="sub-seo-title"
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
                    htmlFor="sub-meta-desc"
                    className="block text-xs font-medium text-gray-700"
                  >
                    Meta Description
                  </label>
                  <input
                    id="sub-meta-desc"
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
                    ? "Update Subcategory"
                    : "Save Subcategory"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Delete Confirmation Dialog (with product reassignment when needed) */}
      {deleteTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-sub-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="w-full max-w-md border border-gray-200 bg-white p-6">
            <h3
              id="delete-sub-title"
              className="font-sans text-base font-semibold text-gray-900"
            >
              Delete Subcategory
            </h3>

            {(deleteTarget._count?.products ?? 0) > 0 ? (
              <div className="mt-3 space-y-3">
                <p className="text-sm text-gray-600">
                  <strong className="text-gray-900">{deleteTarget.name}</strong>{" "}
                  contains{" "}
                  <strong className="text-gray-900">
                    {deleteTarget._count.products}
                  </strong>{" "}
                  product(s). Select another subcategory to reassign those
                  products before deleting:
                </p>
                <div>
                  <label
                    htmlFor="reassign-sub-select"
                    className="block text-xs font-medium text-gray-700"
                  >
                    Reassign Products To *
                  </label>
                  <select
                    id="reassign-sub-select"
                    value={reassignToId}
                    onChange={(e) => setReassignToId(e.target.value)}
                    className="mt-1 h-9 w-full border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
                  >
                    <option value="">Select target subcategory</option>
                    {reassignmentOptions.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.category?.name} → {opt.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-sm text-gray-600">
                Are you sure you want to delete{" "}
                <strong className="text-gray-900">{deleteTarget.name}</strong>?
              </p>
            )}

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
                disabled={
                  busyId === deleteTarget.id ||
                  ((deleteTarget._count?.products ?? 0) > 0 && !reassignToId)
                }
                onClick={handleConfirmDelete}
                className="h-9 bg-red-600 px-4 text-xs font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busyId === deleteTarget.id
                  ? "Deleting..."
                  : (deleteTarget._count?.products ?? 0) > 0
                  ? "Reassign & Delete"
                  : "Delete"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
