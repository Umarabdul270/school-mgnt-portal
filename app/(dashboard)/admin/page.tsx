import { redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import { isAdmin } from "@/lib/auth/rbac";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await verifySession();
  if (!session) redirect("/login");
  if (!isAdmin(session.role)) redirect("/");

  return (
    <div>
      <h1 className="text-lg font-semibold text-slate-900">Administration</h1>
      <p className="mt-2 text-sm text-slate-600">
        User management, academic structure (sessions, terms, classes, subjects),
        enrollment, and grading configuration will live here.
      </p>
    </div>
  );
}
