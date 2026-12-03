"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, MessageCircle, Sparkles } from "lucide-react";
import { ROUTES } from "@/config/routes";
import { buildWhatsAppEnquiryUrl } from "@/config/site";
import { EXTERNAL_LINK_PROPS } from "@/utils/sanitize";

export default function MobileBottomNav() {
  const pathname = usePathname();

  const items = [
    {
      label: "Home",
      href: ROUTES.HOME,
      icon: Home,
      isActive: pathname === ROUTES.HOME,
    },
    {
      label: "Categories",
      href: ROUTES.COLLECTIONS,
      icon: LayoutGrid,
      isActive:
        pathname === ROUTES.COLLECTIONS ||
        pathname.startsWith("/collections/"),
    },
    {
      label: "Jewellery",
      href: ROUTES.PRODUCTS,
      icon: Sparkles,
      isActive:
        pathname === ROUTES.PRODUCTS || pathname.startsWith("/products/"),
    },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed inset-x-3 bottom-3 z-30 rounded-full border border-border-strong/70 bg-surface/95 px-2 py-1.5 shadow-lg backdrop-blur-md lg:hidden"
    >
      <ul className="grid grid-cols-4 items-center gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-full py-1.5 text-[10px] font-medium tracking-[0.06em] transition-colors ${
                  item.isActive
                    ? "bg-bg-secondary text-ink"
                    : "text-muted hover:text-ink"
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    item.isActive ? "text-gold-text" : "text-current"
                  }`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}

        <li>
          <a
            href={buildWhatsAppEnquiryUrl()}
            {...EXTERNAL_LINK_PROPS}
            className="flex flex-col items-center justify-center gap-0.5 rounded-full py-1.5 text-[10px] font-medium tracking-[0.06em] text-muted transition-colors hover:text-ink"
          >
            <MessageCircle className="h-4 w-4 text-gold-text" aria-hidden="true" />
            <span>Enquire</span>
          </a>
        </li>
      </ul>
    </nav>
  );
}
