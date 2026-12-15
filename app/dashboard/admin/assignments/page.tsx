import { redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import { isAdmin } from "@/lib/auth/rbac";
import {
  getCurrentSession,
  listTeachers,
  listSubjects,
  listClasses,
  listAssignments,
} from "@/lib/queries";
import AssignmentForm from "./assignment-form";

export const dynamic = "force-dynamic";

export default async function AssignmentsPage() {
  const session = await verifySession();
  if (!session) redirect("/login");
  if (!isAdmin(session.role)) redirect("/dashboard");

  const current = await getCurrentSession();
  if (!current) {
    return <p className="text-sm text-red-600">No active academic session.</p>;
  }

  const [teachers, subjects, classes, assignments] = await Promise.all([
    listTeachers(),
    listSubjects(),
    listClasses(current.id),
    listAssignments(current.id),
  ]);

  const teacherOptions = teachers.map((t) => ({
    id: t.id,
    name: `${t.firstName} ${t.lastName}`,
  }));
  const subjectOptions = subjects.map((s) => ({ id: s.id, name: s.name }));
  const classOptions = classes.map((c) => ({ id: c.id, name: c.name }));

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-1">
        <h2 className="text-sm font-semibold text-slate-900">
          Assign teacher
        </h2>
        <p className="mb-3 text-sm text-slate-500">
          One teacher per subject per class per session.
        </p>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <AssignmentForm
            teachers={teacherOptions}
            subjects={subjectOptions}
            classes={classOptions}
          />
        </div>
      </div>

      <div className="lg:col-span-2">
        <h2 className="text-sm font-semibold text-slate-900">
          Assignments ({assignments.length})
        </h2>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2">Teacher</th>
                <th className="px-4 py-2">Subject</th>
                <th className="px-4 py-2">Class</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assignments.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-2 font-medium text-slate-900">
                    {a.teacherName}
                  </td>
                  <td className="px-4 py-2 text-slate-500">{a.subjectName}</td>
                  <td className="px-4 py-2 text-slate-500">{a.className}</td>
                </tr>
              ))}
              {assignments.length === 0 && (
                <tr>
                  <td
                    colSpan={3}
                    className="px-4 py-6 text-center text-slate-400"
                  >
                    No assignments yet.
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
