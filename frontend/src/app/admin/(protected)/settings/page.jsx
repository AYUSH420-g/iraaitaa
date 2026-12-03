import dynamic from "next/dynamic";
import { AdminPageSkeleton } from "@/components/ui/PageSkeletons";
import { fetchAdminBackendServer } from "@/services/adminServerAuth";

const AdminSettingsClient = dynamic(
  () => import("@/components/admin/AdminSettingsClient"),
  { loading: () => <AdminPageSkeleton /> }
);

export const metadata = {
  title: "Website Settings",
};

export default async function AdminSettingsPage() {
  const settings = await fetchAdminBackendServer("/api/admin/settings");

  return <AdminSettingsClient initialSettings={settings} />;
}
