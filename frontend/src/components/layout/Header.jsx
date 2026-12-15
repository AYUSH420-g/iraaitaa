import HeaderClient from "@/components/layout/HeaderClient";
import { getNavigationCategories } from "@/services/categoryService";

export default async function Header({ initialCategories } = {}) {
  const categories =
    Array.isArray(initialCategories) && initialCategories.length
      ? initialCategories
      : await getNavigationCategories();

  return <HeaderClient categories={categories} />;
}
