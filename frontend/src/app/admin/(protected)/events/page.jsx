import dynamic from "next/dynamic";
import { AdminPageSkeleton } from "@/components/ui/PageSkeletons";
import { fetchAdminBackendServer } from "@/services/adminServerAuth";

const AdminEventsManager = dynamic(
  () => import("@/components/admin/AdminEventsManager"),
  { loading: () => <AdminPageSkeleton /> }
);

export const metadata = {
  title: "Events",
};

export default async function AdminEventsPage() {
  const events = await fetchAdminBackendServer("/api/admin/events");

  return <AdminEventsManager initialEvents={events || []} />;
}
