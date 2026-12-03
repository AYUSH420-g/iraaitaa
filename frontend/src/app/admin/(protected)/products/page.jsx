import dynamic from "next/dynamic";
import { AdminPageSkeleton } from "@/components/ui/PageSkeletons";
import { fetchAdminBackendServer } from "@/services/adminServerAuth";

const AdminProductsTable = dynamic(
  () => import("@/components/admin/AdminProductsTable"),
  { loading: () => <AdminPageSkeleton /> }
);

export const metadata = {
  title: "Products",
};

export default async function AdminProductsPage() {
  const [productsData, categories] = await Promise.all([
    fetchAdminBackendServer("/api/admin/products?page=1&limit=6"),
    fetchAdminBackendServer("/api/admin/categories"),
  ]);

  return (
    <AdminProductsTable
      initialData={
        productsData || {
          items: [],
          pagination: { page: 1, limit: 6, total: 0, totalPages: 1 },
        }
      }
      categories={categories || []}
    />
  );
}
