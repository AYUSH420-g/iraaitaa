import dynamic from "next/dynamic";
import { AdminPageSkeleton } from "@/components/ui/PageSkeletons";
import { fetchAdminBackendServer } from "@/services/adminServerAuth";

const AdminCategoriesManager = dynamic(
  () => import("@/components/admin/AdminCategoriesManager"),
  { loading: () => <AdminPageSkeleton /> }
);

export const metadata = {
  title: "Categories",
};

export default async function AdminCategoriesPage() {
  const categories = await fetchAdminBackendServer("/api/admin/categories");

  return <AdminCategoriesManager initialCategories={categories || []} />;
}
