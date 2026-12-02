import { Suspense } from "react";
import { redirect } from "next/navigation";
import AdminLoginForm from "@/components/admin/AdminLoginForm";
import { getServerAdminSession } from "@/services/adminServerAuth";

export const metadata = {
  title: "Admin Login",
};

async function RedirectIfAuthenticated() {
  const session = await getServerAdminSession();
  if (session?.admin) {
    redirect("/admin");
  }
  return null;
}

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <Suspense fallback={null}>
        <RedirectIfAuthenticated />
      </Suspense>

      <div className="w-full max-w-sm border border-gray-200 bg-white p-8">
        <h1 className="font-sans text-xl font-semibold text-gray-900">
          Admin Login
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Sign in to manage products, categories, and website settings.
        </p>

        <AdminLoginForm />
      </div>
    </main>
  );
}
