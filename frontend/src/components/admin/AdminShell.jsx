"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Calendar,
  ExternalLink,
  FolderTree,
  Images,
  LayoutDashboard,
  Layers,
  LogOut,
  Megaphone,
  Menu,
  Package,
  Power,
  Settings,
  X,
} from "lucide-react";
import EmergencyToggleModal from "@/components/admin/EmergencyToggleModal";
import { adminLogout, setCsrfToken } from "@/services/adminApi";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Categories", href: "/admin/categories", icon: FolderTree },
  { label: "Subcategories", href: "/admin/subcategories", icon: Layers },
  { label: "Events", href: "/admin/events", icon: Calendar },
  { label: "Popup", href: "/admin/popup", icon: Megaphone },
  { label: "Home Banners", href: "/admin/home-banners", icon: Images },
  { label: "Website Settings", href: "/admin/settings", icon: Settings },
];

export default function AdminShell({
  admin,
  csrfToken,
  isSiteOnline = true,
  children,
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);

  useEffect(() => {
    if (csrfToken) {
      setCsrfToken(csrfToken);
    }
  }, [csrfToken]);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await adminLogout();
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  function renderNavLinks(onItemClick) {
    return (
      <nav aria-label="Admin sidebar navigation" className="flex-1 space-y-1 p-3">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onItemClick}
              className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-gray-900 text-white"
                  : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="mt-4 flex w-full items-center gap-3 border-t border-gray-200 px-3 pt-4 pb-2.5 text-left text-sm font-medium text-gray-700 transition-colors hover:text-red-700 disabled:opacity-50"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
        </button>
      </nav>
    );
  }

  return (
    <div className="flex min-h-screen bg-white text-gray-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-gray-200 bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-gray-200 px-5">
          <Link href="/admin" className="text-base font-semibold text-gray-900">
            Iraaitaa Admin
          </Link>
        </div>
        {renderNavLinks()}
        {admin?.email ? (
          <div className="border-t border-gray-200 px-4 py-3 text-xs text-gray-500 truncate">
            {admin.email}
          </div>
        ) : null}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            className="fixed inset-0 bg-black/30"
            aria-hidden="true"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-64 flex-col border-r border-gray-200 bg-white">
            <div className="flex h-16 items-center justify-between border-b border-gray-200 px-4">
              <span className="text-base font-semibold text-gray-900">
                Iraaitaa Admin
              </span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
                className="flex h-9 w-9 items-center justify-center text-gray-700 hover:bg-gray-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {renderNavLinks(() => setSidebarOpen(false))}
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Admin Header */}
        <header className="sticky top-0 z-30 flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-2 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="flex h-9 w-9 items-center justify-center border border-gray-200 text-gray-700 hover:bg-gray-100 lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <h1 className="font-sans text-base font-semibold text-gray-900 sm:text-lg">
              Admin Panel
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            {/* Website Status Badge */}
            <div
              className={`inline-flex items-center gap-2 border px-3 py-1.5 text-xs font-medium ${
                isSiteOnline
                  ? "border-green-200 bg-green-50 text-green-800"
                  : "border-red-200 bg-red-50 text-red-800"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isSiteOnline ? "bg-green-600" : "bg-red-600"
                }`}
                aria-hidden="true"
              />
              <span>Website: {isSiteOnline ? "Online" : "Offline"}</span>
            </div>

            {/* Emergency ON/OFF Button */}
            <button
              type="button"
              onClick={() => setEmergencyModalOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 border border-gray-300 bg-white px-3 text-xs font-medium text-gray-800 transition-colors hover:border-gray-900 hover:bg-gray-50"
            >
              <Power className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Emergency ON/OFF</span>
            </button>

            {/* View Website Button */}
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 border border-gray-900 bg-gray-900 px-3 text-xs font-medium text-white transition-colors hover:bg-gray-800"
            >
              <span>View Website</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </header>

        <main className="flex-1 bg-gray-50/50 p-4 sm:p-6">{children}</main>
      </div>

      <EmergencyToggleModal
        isOpen={emergencyModalOpen}
        isSiteOnline={isSiteOnline}
        onClose={() => setEmergencyModalOpen(false)}
      />
    </div>
  );
}
