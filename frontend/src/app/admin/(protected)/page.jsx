import Link from "next/link";
import { Plus } from "lucide-react";
import { fetchAdminBackendServer } from "@/services/adminServerAuth";

export const metadata = {
  title: "Dashboard",
};

export default async function AdminDashboardPage() {
  const dashboard = await fetchAdminBackendServer("/api/admin/dashboard");

  const counts = dashboard?.counts || {
    totalProducts: 0,
    activeProducts: 0,
    totalCategories: 0,
    totalSubcategories: 0,
  };

  const isSiteOnline =
    dashboard?.siteStatus?.isSiteOnline !== undefined
      ? dashboard.siteStatus.isSiteOnline
      : true;

  const summaryCards = [
    { label: "Total Products", value: counts.totalProducts },
    { label: "Active Products", value: counts.activeProducts },
    { label: "Total Categories", value: counts.totalCategories },
    { label: "Total Subcategories", value: counts.totalSubcategories },
    { label: "Upcoming Events", value: counts.upcomingEvents ?? 0 },
  ];

  const quickActions = [
    { label: "Add Product", href: "/admin/products/add" },
    { label: "Add Category", href: "/admin/categories" },
    { label: "Add Subcategory", href: "/admin/subcategories" },
    { label: "Add Event", href: "/admin/events" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-sans text-lg font-semibold text-gray-900">
          Dashboard
        </h2>
        <div
          className={`inline-flex items-center gap-2 border px-3 py-1.5 text-xs font-medium ${
            isSiteOnline
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          <span>Website Status:</span>
          <span className="font-semibold">
            {isSiteOnline ? "Online" : "Offline"}
          </span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {summaryCards.map((card) => (
          <div
            key={card.label}
            className="border border-gray-200 bg-white p-5"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              {card.label}
            </p>
            <p className="mt-2 text-2xl font-semibold text-gray-900">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Action Buttons */}
      <div className="border border-gray-200 bg-white p-5">
        <h3 className="font-sans text-sm font-semibold text-gray-900">
          Quick Actions
        </h3>
        <div className="mt-4 flex flex-wrap gap-3">
          {quickActions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="inline-flex h-10 items-center gap-2 border border-gray-300 bg-white px-4 text-sm font-medium text-gray-800 transition-colors hover:border-gray-900 hover:bg-gray-50"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{action.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
