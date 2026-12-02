import AdminSubcategoriesManager from "@/components/admin/AdminSubcategoriesManager";
import { fetchAdminBackendServer } from "@/services/adminServerAuth";

export const metadata = {
  title: "Subcategories",
};

export default async function AdminSubcategoriesPage() {
  const [subcategories, categories] = await Promise.all([
    fetchAdminBackendServer("/api/admin/subcategories"),
    fetchAdminBackendServer("/api/admin/categories"),
  ]);

  return (
    <AdminSubcategoriesManager
      initialSubcategories={subcategories || []}
      categories={categories || []}
    />
  );
}
