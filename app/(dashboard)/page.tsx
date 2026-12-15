import { getCurrentUser } from "@/lib/dal";
import { ROLE_LABELS } from "@/lib/auth/rbac";

export const dynamic = "force-dynamic";

export default async function DashboardHome() {
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-900">
        Welcome, {user.firstName}
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        You are signed in as{" "}
        <span className="font-medium">{ROLE_LABELS[user.role]}</span>.
      </p>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
        <p className="font-medium text-slate-900">Foundation installed</p>
        <p className="mt-2">
          Authentication, role-based access control, and the database schema are
          wired up. Module screens — students, teachers, classes, attendance, and
          results — will be added in the next phases.
        </p>
      </div>
    </div>
  );
}
