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
  const [settings, authData] = await Promise.all([
    fetchAdminBackendServer("/api/admin/settings"),
    fetchAdminBackendServer("/api/admin/auth/me"),
  ]);

  return (
    <AdminSettingsClient
      initialSettings={settings}
      initialTwoFactorEnabled={Boolean(authData?.admin?.twoFactorEnabled)}
    />
  );
}
