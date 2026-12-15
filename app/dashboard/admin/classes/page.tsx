import { redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import { isAdmin, isAdmissionOfficer } from "@/lib/auth/rbac";
import { getCurrentSession, listClasses, listLevels } from "@/lib/queries";
import ClassForm from "./class-form";

export const dynamic = "force-dynamic";

export default async function ClassesPage() {
  const session = await verifySession();
  if (!session) redirect("/login");
  if (!isAdmissionOfficer(session.role)) redirect("/dashboard");

  const current = await getCurrentSession();
  if (!current) {
    return <p className="text-sm text-red-600">No active academic session.</p>;
  }
  const [classes, levels] = await Promise.all([
    listClasses(current.id),
    listLevels(),
  ]);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-1">
        <h2 className="text-sm font-semibold text-slate-900">Add class</h2>
        <p className="mb-3 text-sm text-slate-500">
          One class per level per session.
        </p>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <ClassForm levels={levels} />
        </div>
      </div>

      <div className="lg:col-span-2">
        <h2 className="text-sm font-semibold text-slate-900">
          Classes ({classes.length})
        </h2>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2">Class</th>
                <th className="px-4 py-2">Level</th>
                <th className="px-4 py-2">Students</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {classes.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-2 font-medium text-slate-900">
                    {c.name}
                  </td>
                  <td className="px-4 py-2 text-slate-500">{c.levelName}</td>
                  <td className="px-4 py-2 text-slate-500">{c.enrollmentCount}</td>
                </tr>
              ))}
              {classes.length === 0 && (
                <tr>
                  <td
                    colSpan={3}
                    className="px-4 py-6 text-center text-slate-400"
                  >
                    No classes yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
