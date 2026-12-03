import dynamic from "next/dynamic";
import { AdminPageSkeleton } from "@/components/ui/PageSkeletons";
import { fetchAdminBackendServer } from "@/services/adminServerAuth";

const ProductForm = dynamic(
  () => import("@/components/admin/ProductForm"),
  { loading: () => <AdminPageSkeleton /> }
);

export const metadata = {
  title: "Add Product",
};

export default async function AdminAddProductPage() {
  const [categories, subcategories] = await Promise.all([
    fetchAdminBackendServer("/api/admin/categories"),
    fetchAdminBackendServer("/api/admin/subcategories"),
  ]);

  return (
    <ProductForm
      mode="create"
      categories={categories || []}
      subcategories={subcategories || []}
    />
  );
}
