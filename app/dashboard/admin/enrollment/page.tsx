import { redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import { isAdmin, isAdmissionOfficer } from "@/lib/auth/rbac";
import { getCurrentSession, listClasses, listUnenrolledStudents, listEnrollments } from "@/lib/queries";
import { unenrollStudent } from "@/app/actions/enrollment";
import EnrollmentForm from "./enrollment-form";

export const dynamic = "force-dynamic";

export default async function EnrollmentPage() {
  const session = await verifySession();
  if (!session) redirect("/login");
  if (!isAdmissionOfficer(session.role)) redirect("/dashboard");

  const current = await getCurrentSession();
  if (!current) {
    return <p className="text-sm text-red-600">No active academic session.</p>;
  }

  const [classes, unenrolled, enrollments] = await Promise.all([
    listClasses(current.id),
    listUnenrolledStudents(current.id),
    listEnrollments(current.id),
  ]);

  const classOptions = classes.map((c) => ({ id: c.id, name: c.name }));
  const studentOptions = unenrolled.map((s) => ({
    id: s.id,
    name: `${s.firstName} ${s.lastName} (${s.admissionNo})`,
  }));

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-1">
        <h2 className="text-sm font-semibold text-slate-900">Enroll student</h2>
        <p className="mb-3 text-sm text-slate-500">
          Assign a student to a class for {current.name}.
        </p>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          {studentOptions.length === 0 ? (
            <p className="text-sm text-slate-500">
              All students are already enrolled.
            </p>
          ) : (
            <EnrollmentForm classes={classOptions} students={studentOptions} />
          )}
        </div>
      </div>

      <div className="lg:col-span-2">
        <h2 className="text-sm font-semibold text-slate-900">
          Enrollments ({enrollments.length})
        </h2>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2">Student</th>
                <th className="px-4 py-2">Adm. No.</th>
                <th className="px-4 py-2">Class</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {enrollments.map((e) => (
                <tr key={e.enrollmentId}>
                  <td className="px-4 py-2 font-medium text-slate-900">
                    {e.studentName}
                  </td>
                  <td className="px-4 py-2 text-slate-500">{e.admissionNo}</td>
                  <td className="px-4 py-2 text-slate-500">{e.className}</td>
                  <td className="px-4 py-2 text-right">
                    <form action={unenrollStudent}>
                      <input
                        type="hidden"
                        name="enrollmentId"
                        value={e.enrollmentId}
                      />
                      <button
                        type="submit"
                        className="rounded-lg border border-red-200 px-2 py-1 text-xs text-red-600 transition hover:bg-red-50"
                      >
                        Remove
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
              {enrollments.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-6 text-center text-slate-400"
                  >
                    No enrollments yet.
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
