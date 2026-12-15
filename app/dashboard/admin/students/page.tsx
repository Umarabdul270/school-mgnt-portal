import Link from "next/link";
import { redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import { isAdmissionOfficer } from "@/lib/auth/rbac";
import { getCurrentSession, listClasses, listStudents } from "@/lib/queries";
import StudentForm from "./student-form";

export const dynamic = "force-dynamic";

const STATUS_STYLES: Record<string, string> = {
  ACTIVE: "bg-green-100 text-green-700",
  GRADUATED: "bg-slate-200 text-slate-600",
  WITHDRAWN: "bg-red-100 text-red-700",
  SUSPENDED: "bg-amber-100 text-amber-800",
};

export default async function StudentsPage() {
  const session = await verifySession();
  if (!session) redirect("/login");
  if (!isAdmissionOfficer(session.role)) redirect("/dashboard");

  const current = await getCurrentSession();
  if (!current) {
    return <p className="text-sm text-red-600">No active academic session.</p>;
  }
  const [students, classes] = await Promise.all([
    listStudents(current.id),
    listClasses(current.id),
  ]);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-1">
        <h2 className="text-sm font-semibold text-slate-900">
          Register student
        </h2>
        <p className="mb-3 text-sm text-slate-500">
          Full manual registration — creates a Student login and profile.
        </p>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <StudentForm classes={classes.map((c) => ({ id: c.id, name: c.name }))} />
        </div>
      </div>

      <div className="lg:col-span-2">
        <h2 className="text-sm font-semibold text-slate-900">
          Students ({students.length})
        </h2>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2">Adm. No.</th>
                <th className="px-4 py-2">Name</th>
                <th className="px-4 py-2">Class</th>
                <th className="px-4 py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-2 text-slate-500">{s.admissionNo}</td>
                  <td className="px-4 py-2 font-medium text-slate-900">
                    <Link
                      href={`/dashboard/admin/students/${s.id}`}
                      className="hover:underline"
                    >
                      {s.firstName} {s.lastName}
                    </Link>
                  </td>
                  <td className="px-4 py-2 text-slate-500">
                    {s.className ?? "—"}
                  </td>
                  <td className="px-4 py-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        STATUS_STYLES[s.status] ?? "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-6 text-center text-slate-400"
                  >
                    No students yet.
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
