import { notFound } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";
import { fetchAdminBackendServer } from "@/services/adminServerAuth";

export const metadata = {
  title: "Edit Product",
};

export default async function AdminEditProductPage({ params }) {
  const { id } = await params;

  const [product, categories, subcategories] = await Promise.all([
    fetchAdminBackendServer(`/api/admin/products/${encodeURIComponent(id)}`),
    fetchAdminBackendServer("/api/admin/categories"),
    fetchAdminBackendServer("/api/admin/subcategories"),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <ProductForm
      mode="edit"
      initialProduct={product}
      categories={categories || []}
      subcategories={subcategories || []}
    />
  );
}
