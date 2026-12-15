import { redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import { isAdmin, isAdmissionOfficer } from "@/lib/auth/rbac";
import { getCurrentSession, listStudents } from "@/lib/queries";
import StudentForm from "./student-form";

export const dynamic = "force-dynamic";

export default async function StudentsPage() {
  const session = await verifySession();
  if (!session) redirect("/login");
  if (!isAdmissionOfficer(session.role)) redirect("/dashboard");

  const current = await getCurrentSession();
  if (!current) {
    return <p className="text-sm text-red-600">No active academic session.</p>;
  }
  const students = await listStudents(current.id);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-1">
        <h2 className="text-sm font-semibold text-slate-900">Add student</h2>
        <p className="mb-3 text-sm text-slate-500">
          Creates a Student login and profile.
        </p>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <StudentForm />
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
                <th className="px-4 py-2">Email</th>
                <th className="px-4 py-2">Class</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-2 text-slate-500">{s.admissionNo}</td>
                  <td className="px-4 py-2 font-medium text-slate-900">
                    {s.firstName} {s.lastName}
                  </td>
                  <td className="px-4 py-2 text-slate-500">{s.email}</td>
                  <td className="px-4 py-2 text-slate-500">
                    {s.className ?? "—"}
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
