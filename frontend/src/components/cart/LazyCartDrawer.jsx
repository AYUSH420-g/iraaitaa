"use client";

import dynamic from "next/dynamic";
import { useCart } from "@/context/CartContext";

const CartDrawer = dynamic(() => import("@/components/cart/CartDrawer"), {
  ssr: false,
});

export default function LazyCartDrawer() {
  const { isCartOpen } = useCart();

  if (!isCartOpen) {
    return null;
  }

  return <CartDrawer />;
}
