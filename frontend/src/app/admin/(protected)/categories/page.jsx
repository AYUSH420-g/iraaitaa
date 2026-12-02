import AdminCategoriesManager from "@/components/admin/AdminCategoriesManager";
import { fetchAdminBackendServer } from "@/services/adminServerAuth";

export const metadata = {
  title: "Categories",
};

export default async function AdminCategoriesPage() {
  const categories = await fetchAdminBackendServer("/api/admin/categories");

  return <AdminCategoriesManager initialCategories={categories || []} />;
}
