import AdminSettingsClient from "@/components/admin/AdminSettingsClient";
import { fetchAdminBackendServer } from "@/services/adminServerAuth";

export const metadata = {
  title: "Website Settings",
};

export default async function AdminSettingsPage() {
  const settings = await fetchAdminBackendServer("/api/admin/settings");

  return <AdminSettingsClient initialSettings={settings} />;
}
