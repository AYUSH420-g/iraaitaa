"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Trash2, Upload } from "lucide-react";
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

export default function ProductForm({
  mode = "create",
  initialProduct = null,
  categories = [],
  subcategories = [],
}) {
  const router = useRouter();
  const isEdit = mode === "edit" && initialProduct;

  const defaultCategoryId =
    initialProduct?.categoryId || categories[0]?.id || "";
  const initialFilteredSubs = subcategories.filter(
    (s) => String(s.categoryId) === String(defaultCategoryId)
  );
  const defaultSubcategoryId =
    initialProduct?.subcategoryId || initialFilteredSubs[0]?.id || "";

  const [name, setName] = useState(initialProduct?.name || "");
  const [slug, setSlug] = useState(initialProduct?.slug || "");
  const [slugTouched, setSlugTouched] = useState(Boolean(isEdit));
  const [sku, setSku] = useState(initialProduct?.sku || "");
  const [categoryId, setCategoryId] = useState(
    defaultCategoryId ? String(defaultCategoryId) : ""
  );
  const [subcategoryId, setSubcategoryId] = useState(
    defaultSubcategoryId ? String(defaultSubcategoryId) : ""
  );
  const [price, setPrice] = useState(
    initialProduct?.price !== undefined ? String(initialProduct.price) : ""
  );
  const [originalPrice, setOriginalPrice] = useState(
    initialProduct?.originalPrice !== null &&
      initialProduct?.originalPrice !== undefined
      ? String(initialProduct.originalPrice)
      : ""
  );
  const [shortDescription, setShortDescription] = useState(
    initialProduct?.shortDescription || ""
  );
  const [description, setDescription] = useState(
    initialProduct?.description || ""
  );

  // Jewellery specifications
  const [metalType, setMetalType] = useState(initialProduct?.metalType || "");
  const [purity, setPurity] = useState(initialProduct?.purity || "");
  const [weight, setWeight] = useState(
    initialProduct?.weight !== null && initialProduct?.weight !== undefined
      ? String(initialProduct.weight)
      : ""
  );
  const [weightUnit, setWeightUnit] = useState(
    initialProduct?.weightUnit || "g"
  );
  const [size, setSize] = useState(initialProduct?.size || "");
  const [gemstone, setGemstone] = useState(initialProduct?.gemstone || "");
  const [careInstructions, setCareInstructions] = useState(
    initialProduct?.careInstructions || ""
  );

  // Product settings
  const initialStockOption =
    (initialProduct?.availability || "IN_STOCK") === "IN_STOCK" &&
    initialProduct?.stockQuantity >= 1 &&
    initialProduct?.stockQuantity <= 10
      ? String(initialProduct.stockQuantity)
      : initialProduct?.availability || "IN_STOCK";
  const [stockOption, setStockOption] = useState(initialStockOption);
  const [isActive, setIsActive] = useState(
    initialProduct?.isActive !== undefined ? initialProduct.isActive : true
  );
  const [isFeatured, setIsFeatured] = useState(
    Boolean(initialProduct?.isFeatured)
  );
  const [isNewArrival, setIsNewArrival] = useState(
    Boolean(initialProduct?.isNewArrival)
  );
  const [isBestSeller, setIsBestSeller] = useState(
    Boolean(initialProduct?.isBestSeller)
  );
  const [isTopRated, setIsTopRated] = useState(
    Boolean(initialProduct?.isTopRated)
  );
  const [isTrending, setIsTrending] = useState(
    Boolean(initialProduct?.isTrending)
  );
  const [displayOrder, setDisplayOrder] = useState(
    initialProduct?.displayOrder !== undefined
      ? String(initialProduct.displayOrder)
      : "0"
  );

  // SEO fields
  const [seoTitle, setSeoTitle] = useState(initialProduct?.seoTitle || "");
  const [metaDescription, setMetaDescription] = useState(
    initialProduct?.metaDescription || ""
  );

  // Images
  const [images, setImages] = useState(
    (initialProduct?.images || []).map((img, idx) => ({
      id: img.id || null,
      imageUrl: img.imageUrl,
      altText: img.altText || "",
      displayOrder:
        typeof img.displayOrder === "number" ? img.displayOrder : idx,
      isPrimary: Boolean(img.isPrimary),
    }))
  );

  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const availableSubcategories = subcategories.filter(
    (s) => String(s.categoryId) === String(categoryId)
  );

  function handleNameChange(value) {
    setName(value);
    if (!slugTouched) {
      setSlug(toSlug(value));
    }
  }

  function handleCategoryChange(nextCatId) {
    setCategoryId(nextCatId);
    const matchingSubs = subcategories.filter(
      (s) => String(s.categoryId) === String(nextCatId)
    );
    setSubcategoryId(matchingSubs[0] ? String(matchingSubs[0].id) : "");
  }

  async function handleFileUpload(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;

    setIsUploading(true);
    setError("");
    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("images", file));

      const res = await adminRequest("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const uploaded = res.data?.images || [];
      setImages((prev) => {
        const hasPrimary = prev.some((item) => item.isPrimary);
        const merged = [
          ...prev,
          ...uploaded.map((item, idx) => ({
            id: null,
            imageUrl: item.imageUrl,
            altText: name || "",
            displayOrder: prev.length + idx,
            isPrimary: !hasPrimary && idx === 0,
          })),
        ];
        return merged.map((img, i) => ({ ...img, displayOrder: i }));
      });
    } catch (err) {
      setError(err.message || "Failed to upload selected images.");
    } finally {
      setIsUploading(false);
    }
  }

  function handleRemoveImage(index) {
    setImages((prev) => {
      const filtered = prev.filter((_, i) => i !== index);
      if (filtered.length > 0 && !filtered.some((img) => img.isPrimary)) {
        filtered[0] = { ...filtered[0], isPrimary: true };
      }
      return filtered.map((img, i) => ({ ...img, displayOrder: i }));
    });
  }

  function handleSetPrimary(index) {
    setImages((prev) =>
      prev.map((img, i) => ({ ...img, isPrimary: i === index }))
    );
  }

  function handleMoveImage(index, direction) {
    setImages((prev) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      return copy.map((img, i) => ({ ...img, displayOrder: i }));
    });
  }

  function handleAltTextChange(index, value) {
    setImages((prev) =>
      prev.map((img, i) => (i === index ? { ...img, altText: value } : img))
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const numericPrice = Number(price);
    const numericOriginal = originalPrice ? Number(originalPrice) : null;

    if (!name.trim() || !sku.trim()) {
      setError("Product name and SKU are required.");
      return;
    }
    if (!categoryId || !subcategoryId) {
      setError("Please select both a category and subcategory.");
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError("Please enter a valid price greater than zero.");
      return;
    }
    if (numericOriginal !== null && numericOriginal < numericPrice) {
      setError("Original price must be greater than or equal to price.");
      return;
    }

    setIsSubmitting(true);
    try {
      const numericStock = Number(stockOption);
      const isLimitedStock =
        Number.isInteger(numericStock) &&
        numericStock >= 1 &&
        numericStock <= 10;
      const resolvedAvailability = isLimitedStock ? "IN_STOCK" : stockOption;
      const resolvedStockQuantity = isLimitedStock ? numericStock : null;

      const payload = {
        name: name.trim(),
        slug: slug.trim() || toSlug(name),
        sku: sku.trim().toUpperCase(),
        categoryId: String(categoryId),
        subcategoryId: String(subcategoryId),
        price: numericPrice,
        originalPrice: numericOriginal,
        shortDescription: shortDescription.trim() || null,
        description: description.trim(),
        metalType: metalType.trim() || null,
        purity: purity.trim() || null,
        weight: weight ? Number(weight) : null,
        weightUnit: weightUnit || "g",
        size: size.trim() || null,
        gemstone: gemstone.trim() || null,
        careInstructions: careInstructions.trim() || null,
        availability: resolvedAvailability,
        stockQuantity: resolvedStockQuantity,
        isActive,
        isFeatured,
        isNewArrival,
        isBestSeller,
        isTopRated,
        isTrending,
        displayOrder: Number(displayOrder) || 0,
        seoTitle: seoTitle.trim() || null,
        metaDescription: metaDescription.trim() || null,
        images: images.map((img, idx) => ({
          imageUrl: img.imageUrl,
          altText: img.altText.trim() || null,
          displayOrder: idx,
          isPrimary: Boolean(img.isPrimary),
        })),
      };

      const endpoint = isEdit
        ? `/api/admin/products/${initialProduct.id}`
        : "/api/admin/products";
      const method = isEdit ? "PATCH" : "POST";

      const result = await adminRequest(endpoint, {
        method,
        body: JSON.stringify(payload),
      });

      await revalidateStorefrontPaths(result?.data?.slug || payload.slug);
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      if (err.details?.length) {
        setError(
          err.details.map((d) => `${d.field}: ${d.message}`).join(" | ")
        );
      } else {
        setError(err.message || "Failed to save product.");
      }
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-sans text-lg font-semibold text-gray-900">
          {isEdit ? `Edit Product` : "Add Product"}
        </h2>
        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/products"
            className="inline-flex h-9 items-center border border-gray-300 bg-white px-4 text-xs font-medium text-gray-800 hover:border-gray-900"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting || isUploading}
            className="inline-flex h-9 items-center bg-gray-900 px-4 text-xs font-medium text-white hover:bg-gray-800 disabled:opacity-50"
          >
            {isSubmitting
              ? "Saving..."
              : isEdit
              ? "Update Product"
              : "Save Product"}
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

      {/* 1. Basic Information */}
      <section className="border border-gray-200 bg-white p-5 space-y-4">
        <h3 className="border-b border-gray-200 pb-2.5 font-sans text-sm font-semibold text-gray-900">
          Basic Information
        </h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor="prod-name"
              className="block text-xs font-medium text-gray-700"
            >
              Product Name *
            </label>
            <input
              id="prod-name"
              type="text"
              required
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              className="mt-1 h-10 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prod-sku"
              className="block text-xs font-medium text-gray-700"
            >
              SKU *
            </label>
            <input
              id="prod-sku"
              type="text"
              required
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="IRA-RNG-101"
              className="mt-1 h-10 w-full border border-gray-300 px-3 text-sm text-gray-900 uppercase focus:border-gray-900 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prod-category"
              className="block text-xs font-medium text-gray-700"
            >
              Category *
            </label>
            <select
              id="prod-category"
              required
              value={categoryId}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="mt-1 h-10 w-full border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
            >
              <option value="">Select Category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="prod-subcategory"
              className="block text-xs font-medium text-gray-700"
            >
              Subcategory *
            </label>
            <select
              id="prod-subcategory"
              required
              value={subcategoryId}
              onChange={(e) => setSubcategoryId(e.target.value)}
              className="mt-1 h-10 w-full border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
            >
              <option value="">Select Subcategory</option>
              {availableSubcategories.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="prod-price"
              className="block text-xs font-medium text-gray-700"
            >
              Price (INR) *
            </label>
            <input
              id="prod-price"
              type="number"
              min="1"
              step="0.01"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="mt-1 h-10 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prod-original-price"
              className="block text-xs font-medium text-gray-700"
            >
              Original Price (INR, optional)
            </label>
            <input
              id="prod-original-price"
              type="number"
              min="0"
              step="0.01"
              value={originalPrice}
              onChange={(e) => setOriginalPrice(e.target.value)}
              className="mt-1 h-10 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="prod-short-desc"
            className="block text-xs font-medium text-gray-700"
          >
            Short Description
          </label>
          <input
            id="prod-short-desc"
            type="text"
            maxLength={500}
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            className="mt-1 h-10 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="prod-description"
            className="block text-xs font-medium text-gray-700"
          >
            Full Product Description *
          </label>
          <textarea
            id="prod-description"
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full border border-gray-300 p-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
          />
        </div>
      </section>

      {/* 2. Jewellery Specifications */}
      <section className="border border-gray-200 bg-white p-5 space-y-4">
        <h3 className="border-b border-gray-200 pb-2.5 font-sans text-sm font-semibold text-gray-900">
          Jewellery Specifications
        </h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label
              htmlFor="prod-metal"
              className="block text-xs font-medium text-gray-700"
            >
              Metal Type
            </label>
            <input
              id="prod-metal"
              type="text"
              value={metalType}
              onChange={(e) => setMetalType(e.target.value)}
              placeholder="e.g. 18K Yellow Gold"
              className="mt-1 h-10 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prod-purity"
              className="block text-xs font-medium text-gray-700"
            >
              Purity
            </label>
            <input
              id="prod-purity"
              type="text"
              value={purity}
              onChange={(e) => setPurity(e.target.value)}
              placeholder="e.g. 18K (750)"
              className="mt-1 h-10 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <label
                htmlFor="prod-weight"
                className="block text-xs font-medium text-gray-700"
              >
                Weight
              </label>
              <input
                id="prod-weight"
                type="number"
                min="0"
                step="0.01"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="mt-1 h-10 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="prod-weight-unit"
                className="block text-xs font-medium text-gray-700"
              >
                Unit
              </label>
              <select
                id="prod-weight-unit"
                value={weightUnit}
                onChange={(e) => setWeightUnit(e.target.value)}
                className="mt-1 h-10 w-full border border-gray-300 bg-white px-2 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
              >
                <option value="g">g</option>
                <option value="mg">mg</option>
                <option value="ct">ct</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="prod-size"
              className="block text-xs font-medium text-gray-700"
            >
              Size
            </label>
            <input
              id="prod-size"
              type="text"
              value={size}
              onChange={(e) => setSize(e.target.value)}
              placeholder="e.g. US 6 / IN 12"
              className="mt-1 h-10 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="prod-gemstone"
              className="block text-xs font-medium text-gray-700"
            >
              Gemstone
            </label>
            <input
              id="prod-gemstone"
              type="text"
              value={gemstone}
              onChange={(e) => setGemstone(e.target.value)}
              placeholder="e.g. Natural Diamond (0.45 ct)"
              className="mt-1 h-10 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="prod-care"
            className="block text-xs font-medium text-gray-700"
          >
            Jewellery Care Instructions
          </label>
          <textarea
            id="prod-care"
            rows={2}
            value={careInstructions}
            onChange={(e) => setCareInstructions(e.target.value)}
            className="mt-1 w-full border border-gray-300 p-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
          />
        </div>
      </section>

      {/* 3. Product Images */}
      <section className="border border-gray-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-2.5">
          <h3 className="font-sans text-sm font-semibold text-gray-900">
            Product Images
          </h3>

          <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-gray-300 bg-white px-3 text-xs font-medium text-gray-800 hover:border-gray-900">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isUploading ? "Uploading..." : "Upload Images"}</span>
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/avif"
              disabled={isUploading}
              onChange={handleFileUpload}
              className="sr-only"
            />
          </label>
        </div>

        {images.length === 0 ? (
          <p className="text-sm text-gray-500">
            No images uploaded yet. Select JPEG, PNG, WebP, or AVIF images
            (max 5 MB each).
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((img, index) => (
              <div
                key={`${img.imageUrl}-${index}`}
                className="flex flex-col gap-3 border border-gray-200 p-3"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden border border-gray-200 bg-gray-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.imageUrl}
                    alt={img.altText || `Product image ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                  {img.isPrimary ? (
                    <span className="absolute top-2 left-2 bg-gray-900 px-2 py-0.5 text-[10px] font-medium uppercase text-white">
                      Primary
                    </span>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor={`img-alt-${index}`}
                    className="block text-[11px] font-medium text-gray-600"
                  >
                    Alt Text
                  </label>
                  <input
                    id={`img-alt-${index}`}
                    type="text"
                    value={img.altText}
                    onChange={(e) => handleAltTextChange(index, e.target.value)}
                    placeholder="Describe image for accessibility"
                    className="mt-1 h-8 w-full border border-gray-300 px-2 text-xs text-gray-900 focus:border-gray-900 focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-between gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => handleSetPrimary(index)}
                    disabled={img.isPrimary}
                    className="h-7 border border-gray-300 px-2 text-[11px] font-medium text-gray-800 hover:border-gray-900 disabled:bg-gray-100 disabled:text-gray-500"
                  >
                    {img.isPrimary ? "Primary" : "Set Primary"}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => handleMoveImage(index, -1)}
                      aria-label="Move image up"
                      className="flex h-7 w-7 items-center justify-center border border-gray-300 text-gray-700 hover:border-gray-900 disabled:opacity-40"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={index === images.length - 1}
                      onClick={() => handleMoveImage(index, 1)}
                      aria-label="Move image down"
                      className="flex h-7 w-7 items-center justify-center border border-gray-300 text-gray-700 hover:border-gray-900 disabled:opacity-40"
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      aria-label="Remove image"
                      className="flex h-7 w-7 items-center justify-center border border-red-200 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. Product Settings */}
      <section className="border border-gray-200 bg-white p-5 space-y-4">
        <h3 className="border-b border-gray-200 pb-2.5 font-sans text-sm font-semibold text-gray-900">
          Product Settings
        </h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor="prod-availability"
              className="block text-xs font-medium text-gray-700"
            >
              Stock / Availability
            </label>
            <select
              id="prod-availability"
              value={stockOption}
              onChange={(e) => setStockOption(e.target.value)}
              className="mt-1 h-10 w-full border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
            >
              <option value="IN_STOCK">In Stock</option>
              <option value="MADE_TO_ORDER">Made to Order</option>
              <option value="OUT_OF_STOCK">Out of Stock</option>
              <optgroup label="Limited Stock (1–10)">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((qty) => (
                  <option key={qty} value={String(qty)}>
                    {qty} Left
                  </option>
                ))}
              </optgroup>
            </select>
            {Number(stockOption) >= 1 && Number(stockOption) <= 10 ? (
              <p className="mt-1 text-xs text-amber-700">
                Customer card will display: &ldquo;Hurry, only {stockOption}{" "}
                left!&rdquo;
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="prod-order"
              className="block text-xs font-medium text-gray-700"
            >
              Display Order
            </label>
            <input
              id="prod-order"
              type="number"
              min="0"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(e.target.value)}
              className="mt-1 h-10 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-1 text-sm text-gray-800">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-gray-900"
            />
            <span>Active</span>
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 accent-gray-900"
            />
            <span>Featured Product</span>
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={isNewArrival}
              onChange={(e) => setIsNewArrival(e.target.checked)}
              className="h-4 w-4 accent-gray-900"
            />
            <span>New Arrival</span>
          </label>
        </div>

        <div className="border-t border-gray-100 pt-3">
          <p className="text-xs font-medium text-gray-700">
            Product Card Tags{" "}
            <span className="font-normal text-gray-500">
              (Selected tags display on customer product cards)
            </span>
          </p>
          <div className="mt-2.5 flex flex-wrap gap-6 text-sm text-gray-800">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={isBestSeller}
                onChange={(e) => setIsBestSeller(e.target.checked)}
                className="h-4 w-4 accent-gray-900"
              />
              <span>Best Seller</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={isTopRated}
                onChange={(e) => setIsTopRated(e.target.checked)}
                className="h-4 w-4 accent-gray-900"
              />
              <span>Top Rated</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={isTrending}
                onChange={(e) => setIsTrending(e.target.checked)}
                className="h-4 w-4 accent-gray-900"
              />
              <span>Trending</span>
            </label>
          </div>
        </div>
      </section>

      {/* 5. SEO Information */}
      <section className="border border-gray-200 bg-white p-5 space-y-4">
        <h3 className="border-b border-gray-200 pb-2.5 font-sans text-sm font-semibold text-gray-900">
          SEO Information
        </h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor="prod-slug"
              className="block text-xs font-medium text-gray-700"
            >
              Product URL Slug
            </label>
            <input
              id="prod-slug"
              type="text"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
              placeholder="auto-generated-from-name"
              className="mt-1 h-10 w-full border border-gray-300 px-3 font-mono text-xs text-gray-900 focus:border-gray-900 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prod-seo-title"
              className="block text-xs font-medium text-gray-700"
            >
              SEO Title (optional)
            </label>
            <input
              id="prod-seo-title"
              type="text"
              maxLength={255}
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              placeholder={name ? `${name} | Iraaitaa` : "Auto-generated if blank"}
              className="mt-1 h-10 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="prod-meta-desc"
            className="block text-xs font-medium text-gray-700"
          >
            Meta Description (optional)
          </label>
          <textarea
            id="prod-meta-desc"
            rows={2}
            maxLength={500}
            value={metaDescription}
            onChange={(e) => setMetaDescription(e.target.value)}
            placeholder="Defaults to short description if left blank"
            className="mt-1 w-full border border-gray-300 p-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
          />
        </div>
      </section>

      <div className="flex justify-end gap-2.5">
        <Link
          href="/admin/products"
          className="inline-flex h-10 items-center border border-gray-300 bg-white px-5 text-xs font-medium text-gray-800 hover:border-gray-900"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isSubmitting || isUploading}
          className="inline-flex h-10 items-center bg-gray-900 px-5 text-xs font-medium text-white hover:bg-gray-800 disabled:opacity-50"
        >
          {isSubmitting
            ? "Saving..."
            : isEdit
            ? "Update Product"
            : "Save Product"}
        </button>
      </div>
    </form>
  );
}
