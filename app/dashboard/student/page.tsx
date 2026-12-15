import Link from "next/link";
import { redirect } from "next/navigation";
import { verifySession, getCurrentUser } from "@/lib/dal";
import { getCurrentSession, getStudentProfileByUser, getStudentClassName } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function StudentDashboard() {
  const session = await verifySession();
  if (!session) redirect("/login");
  if (session.role !== "STUDENT") redirect("/dashboard");

  const user = await getCurrentUser();
  const sp = await getStudentProfileByUser(session.userId);
  const current = await getCurrentSession();
  const className =
    sp && current ? await getStudentClassName(sp.profile.id, current.id) : null;

  return (
    <div className="max-w-2xl">
      <h1 className="text-lg font-semibold text-slate-900">
        Welcome, {user?.firstName}
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        {className ? `Class: ${className}` : "You are not enrolled in a class yet."}
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link
          href="/dashboard/student/report-card"
          className="block rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-slate-300 hover:shadow-sm"
        >
          <div className="text-sm font-semibold text-slate-900">
            My report card
          </div>
          <div className="mt-1 text-sm text-slate-500">
            View your term results and grades.
          </div>
        </Link>
      </div>
    </div>
  );
}
