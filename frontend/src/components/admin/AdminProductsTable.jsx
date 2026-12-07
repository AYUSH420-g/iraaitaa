"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ExternalLink,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import Skeleton from "@/components/ui/Skeleton";
import { adminRequest } from "@/services/adminApi";
import { revalidateStorefrontPaths } from "@/app/admin/actions";
import { formatPriceINR } from "@/utils/formatPrice";

const ADMIN_PAGE_SIZE = 6;

export default function AdminProductsTable({
  initialData,
  categories = [],
}) {
  const isFirstRender = useRef(true);
  const [items, setItems] = useState(initialData?.items || []);
  const [pagination, setPagination] = useState(
    initialData?.pagination || {
      page: 1,
      limit: ADMIN_PAGE_SIZE,
      total: 0,
      totalPages: 1,
    }
  );

  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [status, setStatus] = useState("all");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [actionBusyId, setActionBusyId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadProducts = useCallback(
    async ({
      nextPage = 1,
      nextSearch = search,
      nextCategoryId = categoryId,
      nextStatus = status,
    } = {}) => {
      setIsLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        params.set("page", String(nextPage));
        params.set("limit", String(ADMIN_PAGE_SIZE));
        if (nextSearch.trim()) params.set("search", nextSearch.trim());
        if (nextCategoryId) params.set("categoryId", nextCategoryId);
        if (nextStatus && nextStatus !== "all") params.set("status", nextStatus);

        const res = await adminRequest(
          `/api/admin/products?${params.toString()}`
        );
        setItems(res.data.items || []);
        setPagination(res.data.pagination);
      } catch (err) {
        setError(err.message || "Failed to load products");
      } finally {
        setIsLoading(false);
      }
    },
    [search, categoryId, status]
  );

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return undefined;
    }
    const timer = setTimeout(() => {
      loadProducts({ nextPage: 1 });
    }, 300);
    return () => clearTimeout(timer);
  }, [search, categoryId, status, loadProducts]);

  async function handleToggleStatus(product) {
    setActionBusyId(product.id);
    setError("");
    try {
      await adminRequest(`/api/admin/products/${product.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !product.isActive }),
      });
      await revalidateStorefrontPaths(product.slug);
      await loadProducts({ nextPage: pagination.page });
    } catch (err) {
      setError(err.message || "Failed to update product status");
    } finally {
      setActionBusyId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setActionBusyId(target.id);
    setError("");
    try {
      await adminRequest(`/api/admin/products/${target.id}`, {
        method: "DELETE",
      });
      setDeleteTarget(null);
      await revalidateStorefrontPaths(target.slug);
      const nextPage =
        items.length === 1 && pagination.page > 1
          ? pagination.page - 1
          : pagination.page;
      await loadProducts({ nextPage });
    } catch (err) {
      setError(err.message || "Failed to delete product");
    } finally {
      setActionBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-sans text-lg font-semibold text-gray-900">
          Products
        </h2>
        <Link
          href="/admin/products/add"
          className="inline-flex h-9 items-center gap-1.5 bg-gray-900 px-4 text-xs font-medium text-white transition-colors hover:bg-gray-800"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Product</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 border border-gray-200 bg-white p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-5">
          <label htmlFor="admin-product-search" className="sr-only">
            Search products by name or SKU
          </label>
          <Search
            className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-gray-400"
            aria-hidden="true"
          />
          <input
            id="admin-product-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or SKU..."
            className="h-10 w-full border border-gray-300 bg-white pr-3 pl-9 text-sm text-gray-900 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-4">
          <label htmlFor="admin-product-category" className="sr-only">
            Filter by category
          </label>
          <select
            id="admin-product-category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="h-10 w-full border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-3">
          <label htmlFor="admin-product-status" className="sr-only">
            Filter by status
          </label>
          <select
            id="admin-product-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-10 w-full border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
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

      {/* Table */}
      <div className="overflow-x-auto border border-gray-200 bg-white">
        <table className="w-full divide-y divide-gray-200 text-left text-sm">
          <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-600">
            <tr>
              <th className="px-3 py-3">Image</th>
              <th className="px-3 py-3">Product Name</th>
              <th className="px-3 py-3">SKU</th>
              <th className="px-3 py-3">Category</th>
              <th className="px-3 py-3">Subcategory</th>
              <th className="px-3 py-3">Price</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {isLoading ? (
              Array.from({ length: ADMIN_PAGE_SIZE }).map((_, idx) => (
                <tr key={`skeleton-${idx}`}>
                  <td className="px-3 py-2.5">
                    <Skeleton className="h-12 w-10" />
                  </td>
                  <td className="px-3 py-2.5">
                    <Skeleton className="h-4 w-40" />
                  </td>
                  <td className="px-3 py-2.5">
                    <Skeleton className="h-3.5 w-24" />
                  </td>
                  <td className="px-3 py-2.5">
                    <Skeleton className="h-3.5 w-20" />
                  </td>
                  <td className="px-3 py-2.5">
                    <Skeleton className="h-3.5 w-24" />
                  </td>
                  <td className="px-3 py-2.5">
                    <Skeleton className="h-4 w-16" />
                  </td>
                  <td className="px-3 py-2.5">
                    <Skeleton className="h-5 w-16" />
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <Skeleton className="ml-auto h-8 w-36" />
                  </td>
                </tr>
              ))
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-3 py-10 text-center text-gray-500">
                  No products found. Click &ldquo;Add Product&rdquo; to create one.
                </td>
              </tr>
            ) : (
              items.map((product) => {
                const primaryImage =
                  product.images?.find((img) => img.isPrimary) ||
                  product.images?.[0];
                const isBusy = actionBusyId === product.id;

                return (
                  <tr key={product.id} className="hover:bg-gray-50/70">
                    <td className="px-3 py-2.5">
                      <div className="h-12 w-10 overflow-hidden border border-gray-200 bg-gray-100">
                        {primaryImage?.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={primaryImage.imageUrl}
                            alt={primaryImage.altText || product.name}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[10px] text-gray-400">
                            No img
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="max-w-[220px] px-3 py-2.5 font-medium text-gray-900">
                      <span className="line-clamp-2">{product.name}</span>
                      {(product.isBestSeller ||
                        product.isTopRated ||
                        product.isTrending ||
                        (product.availability === "IN_STOCK" &&
                          product.stockQuantity >= 1 &&
                          product.stockQuantity <= 10) ||
                        product.availability === "OUT_OF_STOCK") ? (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {product.isBestSeller ? (
                            <span className="border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">
                              Best Seller
                            </span>
                          ) : null}
                          {product.isTopRated ? (
                            <span className="border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">
                              Top Rated
                            </span>
                          ) : null}
                          {product.isTrending ? (
                            <span className="border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">
                              Trending
                            </span>
                          ) : null}
                          {product.availability === "IN_STOCK" &&
                          product.stockQuantity >= 1 &&
                          product.stockQuantity <= 10 ? (
                            <span className="border border-red-200 bg-red-50 px-1.5 py-0.5 text-[10px] font-medium text-red-700">
                              {product.stockQuantity} left
                            </span>
                          ) : null}
                          {product.availability === "OUT_OF_STOCK" ? (
                            <span className="border border-red-200 bg-red-50 px-1.5 py-0.5 text-[10px] font-medium text-red-700">
                              Out of Stock
                            </span>
                          ) : null}
                        </div>
                      ) : null}
                    </td>

                    <td className="px-3 py-2.5 font-mono text-xs text-gray-600">
                      {product.sku}
                    </td>

                    <td className="px-3 py-2.5 text-gray-700">
                      {product.category?.name || "—"}
                    </td>

                    <td className="px-3 py-2.5 text-gray-700">
                      {product.subcategory?.name || "—"}
                    </td>

                    <td className="px-3 py-2.5 font-medium text-gray-900 whitespace-nowrap">
                      {formatPriceINR(product.price)}
                    </td>

                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span
                        className={`inline-block border px-2 py-0.5 text-xs font-medium ${
                          product.isActive
                            ? "border-green-200 bg-green-50 text-green-800"
                            : "border-gray-200 bg-gray-100 text-gray-700"
                        }`}
                      >
                        {product.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          href={`/admin/products/edit/${product.id}`}
                          className="inline-flex h-8 items-center gap-1 border border-gray-300 bg-white px-2 text-xs font-medium text-gray-800 hover:border-gray-900"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </Link>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleStatus(product)}
                          className="inline-flex h-8 items-center border border-gray-300 bg-white px-2 text-xs font-medium text-gray-800 hover:border-gray-900 disabled:opacity-50"
                        >
                          {product.isActive ? "Deactivate" : "Activate"}
                        </button>

                        <a
                          href={`/products/${product.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`View ${product.name}`}
                          className="inline-flex h-8 items-center border border-gray-300 bg-white px-2 text-xs text-gray-700 hover:border-gray-900"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setDeleteTarget(product)}
                          aria-label={`Delete ${product.name}`}
                          className="inline-flex h-8 items-center border border-red-200 bg-white px-2 text-xs text-red-700 hover:border-red-600 hover:bg-red-50 disabled:opacity-50"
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

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-gray-200 bg-white px-4 py-3 text-xs text-gray-600">
        <span>
          Total: <strong className="text-gray-900">{pagination.total}</strong>{" "}
          products · Page {pagination.page} of {pagination.totalPages}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={pagination.page <= 1 || isLoading}
            onClick={() => loadProducts({ nextPage: pagination.page - 1 })}
            className="h-8 border border-gray-300 bg-white px-3 font-medium text-gray-800 hover:border-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={pagination.page >= pagination.totalPages || isLoading}
            onClick={() => loadProducts({ nextPage: pagination.page + 1 })}
            className="h-8 border border-gray-300 bg-white px-3 font-medium text-gray-800 hover:border-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>

      {/* Soft Delete Confirmation Dialog */}
      {deleteTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-product-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="w-full max-w-md border border-gray-200 bg-white p-6">
            <h3
              id="delete-product-title"
              className="font-sans text-base font-semibold text-gray-900"
            >
              Delete Product
            </h3>
            <p className="mt-2 text-sm text-gray-600">
              Are you sure you want to delete{" "}
              <strong className="text-gray-900">{deleteTarget.name}</strong> (SKU:{" "}
              {deleteTarget.sku})? It will be hidden from the public website.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={actionBusyId === deleteTarget.id}
                className="h-9 border border-gray-300 bg-white px-4 text-xs font-medium text-gray-800 hover:border-gray-900"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={actionBusyId === deleteTarget.id}
                className="h-9 bg-red-600 px-4 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {actionBusyId === deleteTarget.id ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
