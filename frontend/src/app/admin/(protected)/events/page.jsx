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
  const [events, pastEvents] = await Promise.all([
    fetchAdminBackendServer("/api/admin/events"),
    fetchAdminBackendServer("/api/admin/events/past"),
  ]);

  return (
    <AdminEventsManager
      initialEvents={events || []}
      initialPastEvents={pastEvents || []}
    />
  );
}
