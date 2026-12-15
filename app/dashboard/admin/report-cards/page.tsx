import { redirect } from "next/navigation";
import Link from "next/link";
import { verifySession } from "@/lib/dal";
import { isAdmin } from "@/lib/auth/rbac";
import { getCurrentSession, listClasses } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ReportCardsPage() {
  const session = await verifySession();
  if (!session) redirect("/login");
  if (!isAdmin(session.role)) redirect("/dashboard");

  const current = await getCurrentSession();
  if (!current) {
    return <p className="text-sm text-red-600">No active academic session.</p>;
  }
  const classes = await listClasses(current.id);

  return (
    <div className="max-w-3xl">
      <h1 className="text-lg font-semibold text-slate-900">Report cards</h1>
      <p className="mt-1 text-sm text-slate-600">
        Select a class to view its term report card.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {classes.map((c) => (
          <Link
            key={c.id}
            href={`/dashboard/admin/report-cards/${c.id}`}
            className="block rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm"
          >
            <div className="text-sm font-semibold text-slate-900">{c.name}</div>
            <div className="mt-1 text-xs text-slate-500">
              {c.levelName} · {c.enrollmentCount} students
            </div>
          </Link>
        ))}
        {classes.length === 0 && (
          <p className="text-sm text-slate-400">No classes yet.</p>
        )}
      </div>
    </div>
  );
}
