import AdminProductsTable from "@/components/admin/AdminProductsTable";
import { fetchAdminBackendServer } from "@/services/adminServerAuth";

export const metadata = {
  title: "Products",
};

export default async function AdminProductsPage() {
  const [productsData, categories] = await Promise.all([
    fetchAdminBackendServer("/api/admin/products?page=1&limit=10"),
    fetchAdminBackendServer("/api/admin/categories"),
  ]);

  return (
    <AdminProductsTable
      initialData={productsData || { items: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 1 } }}
      categories={categories || []}
    />
  );
}
