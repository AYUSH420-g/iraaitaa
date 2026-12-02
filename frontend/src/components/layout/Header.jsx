import AnnouncementBar from "@/components/layout/AnnouncementBar";
import HeaderClient from "@/components/layout/HeaderClient";
import { siteConfig } from "@/config/site";
import { getNavigationCategories } from "@/services/categoryService";

export default async function Header() {
  const categories = await getNavigationCategories();

  return (
    <>
      <AnnouncementBar announcements={siteConfig.announcements} />
      <HeaderClient categories={categories} />
    </>
  );
}
