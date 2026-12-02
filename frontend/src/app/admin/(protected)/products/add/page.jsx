import ProductForm from "@/components/admin/ProductForm";
import { fetchAdminBackendServer } from "@/services/adminServerAuth";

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
