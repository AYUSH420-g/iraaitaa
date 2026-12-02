import { Suspense } from "react";
import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import {
  fetchAdminBackendServer,
  getServerAdminSession,
} from "@/services/adminServerAuth";

async function AuthenticatedAdminShell({ children }) {
  const sessionData = await getServerAdminSession();

  if (!sessionData?.admin) {
    redirect("/admin/login");
  }

  const settings = await fetchAdminBackendServer("/api/admin/settings");
  const isSiteOnline = settings ? settings.isSiteOnline : true;

  return (
    <AdminShell
      admin={sessionData.admin}
      csrfToken={sessionData.csrfToken}
      isSiteOnline={isSiteOnline}
    >
      {children}
    </AdminShell>
  );
}

export default function AdminProtectedLayout({ children }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white text-sm text-gray-500">
          Loading admin panel...
        </div>
      }
    >
      <AuthenticatedAdminShell>{children}</AuthenticatedAdminShell>
    </Suspense>
  );
}
