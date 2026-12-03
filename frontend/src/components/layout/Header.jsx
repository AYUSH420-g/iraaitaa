import HeaderClient from "@/components/layout/HeaderClient";
import { getNavigationCategories } from "@/services/categoryService";

export default async function Header() {
  const categories = await getNavigationCategories();

  return <HeaderClient categories={categories} />;
}
