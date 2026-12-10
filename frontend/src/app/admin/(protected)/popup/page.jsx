import dynamic from "next/dynamic";
import { AdminPageSkeleton } from "@/components/ui/PageSkeletons";
import { fetchAdminBackendServer } from "@/services/adminServerAuth";

const AdminPopupClient = dynamic(
  () => import("@/components/admin/AdminPopupClient"),
  { loading: () => <AdminPageSkeleton /> }
);

export const metadata = {
  title: "Popup",
};

export default async function AdminPopupPage() {
  const settings = await fetchAdminBackendServer("/api/admin/settings");

  return (
    <AdminPopupClient
      initialPopup={settings?.welcomePopup || { isEnabled: false, imageUrl: "" }}
    />
  );
}
