import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import { AdminPageSkeleton } from "@/components/ui/PageSkeletons";
import { fetchAdminBackendServer } from "@/services/adminServerAuth";

const ProductForm = dynamic(
  () => import("@/components/admin/ProductForm"),
  { loading: () => <AdminPageSkeleton /> }
);

export const metadata = {
  title: "Edit Product",
};

export default async function AdminEditProductPage({ params }) {
  const { id } = await params;

  const [product, categories, subcategories, settings] = await Promise.all([
    fetchAdminBackendServer(`/api/admin/products/${encodeURIComponent(id)}`),
    fetchAdminBackendServer("/api/admin/categories"),
    fetchAdminBackendServer("/api/admin/subcategories"),
    fetchAdminBackendServer("/api/admin/settings"),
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
      availableCustomTags={settings?.customProductTags || []}
    />
  );
}
