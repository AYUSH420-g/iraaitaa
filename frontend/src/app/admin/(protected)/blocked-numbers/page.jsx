import dynamic from "next/dynamic";
import { AdminPageSkeleton } from "@/components/ui/PageSkeletons";
import { fetchAdminBackendServer } from "@/services/adminServerAuth";

const AdminBlockedNumbersManager = dynamic(
  () => import("@/components/admin/AdminBlockedNumbersManager"),
  { loading: () => <AdminPageSkeleton /> }
);

export const metadata = {
  title: "Blocked Numbers",
};

export default async function AdminBlockedNumbersPage() {
  const blockedNumbers = await fetchAdminBackendServer(
    "/api/admin/blocked-numbers"
  );

  return (
    <AdminBlockedNumbersManager initialItems={blockedNumbers || []} />
  );
}
