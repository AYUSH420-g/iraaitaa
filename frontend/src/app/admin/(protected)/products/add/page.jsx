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
  const [categories, subcategories, settings] = await Promise.all([
    fetchAdminBackendServer("/api/admin/categories"),
    fetchAdminBackendServer("/api/admin/subcategories"),
    fetchAdminBackendServer("/api/admin/settings"),
  ]);

  return (
    <ProductForm
      mode="create"
      categories={categories || []}
      subcategories={subcategories || []}
      availableCustomTags={settings?.customProductTags || []}
    />
  );
}
