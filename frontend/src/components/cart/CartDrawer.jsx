"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import ProductImage from "@/components/products/ProductImage";
import PolicyConsentCheckbox from "@/components/ui/PolicyConsentCheckbox";
import { useCart } from "@/context/CartContext";
import { ROUTES } from "@/config/routes";
import { formatPriceINR } from "@/utils/formatPrice";
import {
  buildCartWhatsAppUrl,
  validateDeliveryDetails,
  validateWhatsAppConsent,
} from "@/utils/whatsappOrder";

export default function CartDrawer() {
  const {
    items,
    totalItems,
    subtotal,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [agreedToPolicies, setAgreedToPolicies] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (!isCartOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        if (checkoutModalOpen) {
          setCheckoutModalOpen(false);
        } else {
          closeCart();
        }
      }
    }

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCartOpen, checkoutModalOpen, closeCart]);

  if (!isCartOpen) return null;

  function handleCloseDrawer() {
    setCheckoutModalOpen(false);
    setAgreedToPolicies(false);
    setFieldErrors({});
    closeCart();
  }

  function handleOpenCheckoutModal() {
    setAgreedToPolicies(false);
    setFieldErrors({});
    setCheckoutModalOpen(true);
  }

  function handleFieldChange(field, value) {
    if (field === "address") setAddress(value);
    if (field === "city") setCity(value);
    if (field === "pincode") setPincode(value.replace(/\D/g, "").slice(0, 6));
    if (field === "consent") setAgreedToPolicies(Boolean(value));

    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function handleWhatsAppSubmit(event) {
    event.preventDefault();
    const validation = validateDeliveryDetails({ address, city, pincode });
    const consent = validateWhatsAppConsent(agreedToPolicies);
    if (!validation.valid || !consent.valid) {
      setFieldErrors({
        ...validation.errors,
        ...(consent.error ? { consent: consent.error } : {}),
      });
      return;
    }

    const whatsappUrl = buildCartWhatsAppUrl({
      items,
      subtotal,
      ...validation.values,
    });

    const popup = window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    if (!popup) {
      window.location.href = whatsappUrl;
    }
    setCheckoutModalOpen(false);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div
        className="fixed inset-0 bg-ink/50 backdrop-blur-[1px]"
        onClick={handleCloseDrawer}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-surface shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-gold-text" aria-hidden="true" />
            <h2 className="font-serif text-lg font-normal text-ink">
              Your Bag ({totalItems})
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCloseDrawer}
            aria-label="Close bag"
            className="flex h-9 w-9 items-center justify-center text-ink transition-colors hover:bg-bg-secondary"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-bg-secondary text-gold-text">
                <ShoppingBag className="h-7 w-7" aria-hidden="true" />
              </div>
              <p className="mt-4 font-serif text-xl text-ink">
                Your bag is empty
              </p>
              <p className="mt-1.5 max-w-xs text-sm text-muted">
                Explore our handcrafted rings, earrings, necklaces, and bridal
                sets to add pieces to your bag.
              </p>
              <Link
                href={ROUTES.PRODUCTS}
                onClick={closeCart}
                className="mt-6 inline-flex min-h-10 items-center justify-center border border-ink bg-ink px-6 text-xs font-medium uppercase tracking-[0.14em] text-bg-primary transition-colors hover:border-gold hover:bg-gold hover:text-ink"
              >
                Explore Jewellery
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border-subtle">
              {items.map((item) => {
                const productHref = ROUTES.PRODUCT_DETAIL(item.slug);
                return (
                  <li key={item.id} className="flex gap-3.5 py-4">
                    <Link
                      href={productHref}
                      onClick={closeCart}
                      className="relative h-24 w-20 shrink-0 overflow-hidden border border-border-subtle bg-bg-secondary"
                    >
                      <ProductImage
                        src={item.image}
                        alt={item.name}
                        sizes="80px"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={productHref}
                          onClick={closeCart}
                          className="line-clamp-2 font-serif text-sm text-ink hover:text-gold-text"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          aria-label={`Remove ${item.name} from bag`}
                          className="shrink-0 p-1 text-muted transition-colors hover:text-error"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-3">
                        <div className="inline-flex items-center border border-border-strong bg-bg-primary">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.id, item.quantity - 1)
                            }
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="flex h-7 w-7 items-center justify-center text-ink hover:bg-bg-secondary"
                          >
                            <Minus className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <span className="min-w-7 text-center text-xs font-medium text-ink">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.id, item.quantity + 1)
                            }
                            aria-label={`Increase quantity of ${item.name}`}
                            className="flex h-7 w-7 items-center justify-center text-ink hover:bg-bg-secondary"
                          >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-ink">
                          {formatPriceINR(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 ? (
          <div className="border-t border-border-subtle bg-bg-primary px-5 py-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">Estimated Subtotal</span>
              <span className="text-base font-semibold text-ink">
                {formatPriceINR(subtotal)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleOpenCheckoutModal}
              className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 border border-ink bg-ink px-5 text-xs font-medium uppercase tracking-[0.14em] text-bg-primary transition-colors hover:border-gold hover:bg-gold hover:text-ink"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Order / Enquire on WhatsApp
            </button>

            <div className="mt-3 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={handleCloseDrawer}
                className="font-medium text-ink underline underline-offset-4 hover:text-gold-text"
              >
                Continue Shopping
              </button>
              <button
                type="button"
                onClick={clearCart}
                className="text-muted hover:text-error"
              >
                Clear Bag
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* Delivery Details Popup Modal */}
      {checkoutModalOpen && items.length > 0 ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="whatsapp-delivery-title"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
        >
          <div
            className="fixed inset-0 bg-ink/55 backdrop-blur-[1px]"
            aria-hidden="true"
            onClick={() => setCheckoutModalOpen(false)}
          />

          <div className="relative z-10 w-full max-w-md border border-border-strong bg-surface p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-border-subtle pb-3.5">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-gold-text">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delivery Details</span>
                </div>
                <h3
                  id="whatsapp-delivery-title"
                  className="mt-1 font-serif text-xl font-normal text-ink"
                >
                  Where should we deliver?
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutModalOpen(false)}
                aria-label="Close delivery details popup"
                className="flex h-8 w-8 items-center justify-center text-muted hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-3 text-xs text-muted">
              Bag Summary:{" "}
              <span className="font-medium text-ink">
                {totalItems} {totalItems === 1 ? "piece" : "pieces"} ·{" "}
                {formatPriceINR(subtotal)}
              </span>
            </p>

            <form
              onSubmit={handleWhatsAppSubmit}
              noValidate
              className="mt-4 space-y-4"
            >
              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-medium uppercase tracking-[0.1em] text-ink"
                >
                  Address *
                </label>
                <textarea
                  id="checkout-address"
                  rows={3}
                  required
                  value={address}
                  onChange={(e) => handleFieldChange("address", e.target.value)}
                  placeholder="House / Flat No., Building, Street, Landmark"
                  aria-invalid={Boolean(fieldErrors.address)}
                  className="mt-1.5 w-full border border-border-strong bg-bg-primary p-3 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none"
                />
                {fieldErrors.address ? (
                  <p className="mt-1 text-xs text-error" role="alert">
                    {fieldErrors.address}
                  </p>
                ) : null}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="checkout-city"
                    className="block text-xs font-medium uppercase tracking-[0.1em] text-ink"
                  >
                    City *
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => handleFieldChange("city", e.target.value)}
                    placeholder="e.g. Ahmedabad"
                    aria-invalid={Boolean(fieldErrors.city)}
                    className="mt-1.5 h-10 w-full border border-border-strong bg-bg-primary px-3 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none"
                  />
                  {fieldErrors.city ? (
                    <p className="mt-1 text-xs text-error" role="alert">
                      {fieldErrors.city}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="checkout-pincode"
                    className="block text-xs font-medium uppercase tracking-[0.1em] text-ink"
                  >
                    Pincode *
                  </label>
                  <input
                    id="checkout-pincode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={pincode}
                    onChange={(e) =>
                      handleFieldChange("pincode", e.target.value)
                    }
                    placeholder="e.g. 380009"
                    aria-invalid={Boolean(fieldErrors.pincode)}
                    className="mt-1.5 h-10 w-full border border-border-strong bg-bg-primary px-3 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none"
                  />
                  {fieldErrors.pincode ? (
                    <p className="mt-1 text-xs text-error" role="alert">
                      {fieldErrors.pincode}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="border border-border-subtle bg-bg-primary p-3">
                <PolicyConsentCheckbox
                  id="cart-policy-consent"
                  checked={agreedToPolicies}
                  onChange={(checked) => handleFieldChange("consent", checked)}
                  error={fieldErrors.consent}
                />
              </div>

              <div className="flex flex-col-reverse gap-2.5 border-t border-border-subtle pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setCheckoutModalOpen(false)}
                  className="inline-flex min-h-10 items-center justify-center border border-border-strong bg-surface px-4 text-xs font-medium uppercase tracking-[0.12em] text-ink hover:border-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!agreedToPolicies}
                  className={`inline-flex min-h-10 items-center justify-center gap-2 border px-5 text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                    agreedToPolicies
                      ? "border-ink bg-ink text-bg-primary hover:border-gold hover:bg-gold hover:text-ink"
                      : "cursor-not-allowed border-border-subtle bg-bg-secondary text-muted opacity-70"
                  }`}
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Continue to WhatsApp
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
