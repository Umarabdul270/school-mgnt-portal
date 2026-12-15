import { redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import { isAdmin, isRecruitmentOfficer } from "@/lib/auth/rbac";
import { listTeachers } from "@/lib/queries";
import TeacherForm from "./teacher-form";

export const dynamic = "force-dynamic";

export default async function TeachersPage() {
  const session = await verifySession();
  if (!session) redirect("/login");
  if (!isRecruitmentOfficer(session.role)) redirect("/dashboard");

  const teachers = await listTeachers();

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-1">
        <h2 className="text-sm font-semibold text-slate-900">Add teacher</h2>
        <p className="mb-3 text-sm text-slate-500">
          Creates a Teacher login and profile.
        </p>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <TeacherForm />
        </div>
      </div>

      <div className="lg:col-span-2">
        <h2 className="text-sm font-semibold text-slate-900">
          Teachers ({teachers.length})
        </h2>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2">Name</th>
                <th className="px-4 py-2">Email</th>
                <th className="px-4 py-2">Employee No.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {teachers.map((t) => (
                <tr key={t.id}>
                  <td className="px-4 py-2 font-medium text-slate-900">
                    {t.firstName} {t.lastName}
                  </td>
                  <td className="px-4 py-2 text-slate-500">{t.email}</td>
                  <td className="px-4 py-2 text-slate-500">
                    {t.employeeNo ?? "—"}
                  </td>
                </tr>
              ))}
              {teachers.length === 0 && (
                <tr>
                  <td
                    colSpan={3}
                    className="px-4 py-6 text-center text-slate-400"
                  >
                    No teachers yet.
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
