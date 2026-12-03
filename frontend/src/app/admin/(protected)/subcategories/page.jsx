import dynamic from "next/dynamic";
import { AdminPageSkeleton } from "@/components/ui/PageSkeletons";
import { fetchAdminBackendServer } from "@/services/adminServerAuth";

const AdminSubcategoriesManager = dynamic(
  () => import("@/components/admin/AdminSubcategoriesManager"),
  { loading: () => <AdminPageSkeleton /> }
);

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
