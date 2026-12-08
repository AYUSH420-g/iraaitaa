import dynamic from "next/dynamic";
import { AdminPageSkeleton } from "@/components/ui/PageSkeletons";
import { fetchAdminBackendServer } from "@/services/adminServerAuth";
import { DEFAULT_HERO_IMAGES } from "@/config/heroDefaults";

const AdminHomeBannersClient = dynamic(
  () => import("@/components/admin/AdminHomeBannersClient"),
  { loading: () => <AdminPageSkeleton /> }
);

export const metadata = {
  title: "Home Banners",
};

export default async function AdminHomeBannersPage() {
  const settings = await fetchAdminBackendServer("/api/admin/settings");

  return (
    <AdminHomeBannersClient
      initialHeroImages={settings?.heroImages || DEFAULT_HERO_IMAGES}
    />
  );
}
