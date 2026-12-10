"use client";

import { usePathname } from "next/navigation";
import { CartProvider } from "@/context/CartContext";
import LazyCartDrawer from "@/components/cart/LazyCartDrawer";
import WelcomePopup from "@/components/layout/WelcomePopup";

export default function StorefrontShell({
  header,
  footer,
  initialPopup = null,
  children,
}) {
  const pathname = usePathname();
  const isAdminRoute =
    pathname === "/admin" || pathname.startsWith("/admin/");

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <CartProvider>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:border focus:border-ink focus:bg-surface focus:px-4 focus:py-2 focus:text-xs focus:font-medium focus:uppercase focus:tracking-[0.14em] focus:text-ink"
      >
        Skip to main content
      </a>
      {header}
      <div id="main-content" className="flex flex-1 flex-col">
        {children}
      </div>
      {footer}
      <LazyCartDrawer />
      <WelcomePopup initialPopup={initialPopup} />
    </CartProvider>
  );
}
