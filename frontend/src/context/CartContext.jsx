"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const STORAGE_KEY = "iraaitaa_cart_v1";
const CART_EVENT = "iraaitaa:cart-updated";
const EMPTY_CART = [];

function readCartFromStorage() {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) || "[]";
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY_CART;
    return parsed
      .filter(
        (item) =>
          item &&
          typeof item === "object" &&
          item.id &&
          typeof item.name === "string" &&
          Number.isFinite(Number(item.price)) &&
          Number(item.price) >= 0 &&
          Number.isFinite(Number(item.quantity)) &&
          Number(item.quantity) >= 1
      )
      .map((item) => ({
        ...item,
        id: String(item.id),
        price: Number(item.price),
        quantity: Math.min(99, Math.floor(Number(item.quantity))),
      }));
  } catch {
    return EMPTY_CART;
  }
}

function writeCartToStorage(nextItems) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextItems));
    window.dispatchEvent(new CustomEvent(CART_EVENT, { detail: nextItems }));
  } catch {
    // Ignore storage quota errors
  }
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(EMPTY_CART);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    const syncTimer = window.setTimeout(() => {
      setItems(readCartFromStorage());
    }, 0);

    function handleCustomUpdate(event) {
      if (Array.isArray(event.detail)) {
        setItems(event.detail);
      } else {
        setItems(readCartFromStorage());
      }
    }

    function handleStorage(event) {
      if (event.key === STORAGE_KEY) {
        setItems(readCartFromStorage());
      }
    }

    window.addEventListener(CART_EVENT, handleCustomUpdate);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.clearTimeout(syncTimer);
      window.removeEventListener(CART_EVENT, handleCustomUpdate);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const addItem = useCallback((product, quantity = 1) => {
    if (!product?.id) return;
    const current = readCartFromStorage();
    const existingIndex = current.findIndex(
      (item) => String(item.id) === String(product.id)
    );

    let nextItems;
    if (existingIndex >= 0) {
      nextItems = current.map((item, idx) =>
        idx === existingIndex
          ? { ...item, quantity: Math.min(99, item.quantity + quantity) }
          : item
      );
    } else {
      const primaryImage = product.images?.[0];
      nextItems = [
        ...current,
        {
          id: String(product.id),
          slug: product.slug,
          sku: product.sku || "",
          name: product.name,
          price: Number(product.price) || 0,
          originalPrice: product.originalPrice
            ? Number(product.originalPrice)
            : null,
          image: primaryImage?.url || "/images/placeholder-product.jpg",
          quantity: Math.max(1, Math.min(99, quantity)),
        },
      ];
    }

    setItems(nextItems);
    writeCartToStorage(nextItems);
  }, []);

  const updateQuantity = useCallback((productId, quantity) => {
    const current = readCartFromStorage();
    const nextQty = Math.floor(Number(quantity) || 0);
    const nextItems =
      nextQty <= 0
        ? current.filter((item) => String(item.id) !== String(productId))
        : current.map((item) =>
            String(item.id) === String(productId)
              ? { ...item, quantity: Math.min(99, nextQty) }
              : item
          );
    setItems(nextItems);
    writeCartToStorage(nextItems);
  }, []);

  const removeItem = useCallback((productId) => {
    const current = readCartFromStorage();
    const nextItems = current.filter(
      (item) => String(item.id) !== String(productId)
    );
    setItems(nextItems);
    writeCartToStorage(nextItems);
  }, []);

  const clearCart = useCallback(() => {
    setItems(EMPTY_CART);
    writeCartToStorage(EMPTY_CART);
  }, []);

  const value = useMemo(() => {
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    return {
      items,
      totalItems,
      subtotal,
      isCartOpen,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    };
  }, [
    items,
    isCartOpen,
    openCart,
    closeCart,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
