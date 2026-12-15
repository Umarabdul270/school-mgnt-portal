import Link from "next/link";
import { redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import { isAdmin } from "@/lib/auth/rbac";
import { getCurrentSession, getTeacherProfileId, getTeacherAssignments } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function TeacherDashboard() {
  const session = await verifySession();
  if (!session) redirect("/login");
  if (!(isAdmin(session.role) || session.role === "TEACHER")) redirect("/dashboard");

  const current = await getCurrentSession();
  let classes: { classId: string; className: string; subjects: string[] }[] = [];
  if (current) {
    if (session.role === "TEACHER") {
      const teacherId = await getTeacherProfileId(session.userId);
      const assignments = teacherId
        ? await getTeacherAssignments(teacherId, current.id)
        : [];
      const byClass = new Map<string, { className: string; subjects: string[] }>();
      for (const a of assignments) {
        const entry = byClass.get(a.classId) ?? {
          className: a.className,
          subjects: [],
        };
        entry.subjects.push(a.subjectName);
        byClass.set(a.classId, entry);
      }
      classes = Array.from(byClass, ([classId, v]) => ({
        classId,
        className: v.className,
        subjects: v.subjects,
      }));
    }
  }

  return (
    <div className="max-w-4xl">
      <h1 className="text-lg font-semibold text-slate-900">My classes</h1>
      {current && (
        <p className="mt-1 text-sm text-slate-600">
          Session: {current.name}
        </p>
      )}

      <div className="mt-4 space-y-3">
        {classes.map((c) => (
          <div
            key={c.classId}
            className="rounded-2xl border border-slate-200 bg-white p-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  {c.className}
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  {c.subjects.join(", ")}
                </div>
              </div>
              <div className="flex gap-2">
                <Link
                  href={`/dashboard/teacher/attendance?classId=${c.classId}`}
                  className="rounded-lg border border-slate-300 px-3 py-1 text-sm text-slate-700 hover:bg-slate-50"
                >
                  Attendance
                </Link>
                <Link
                  href={`/dashboard/teacher/results?classId=${c.classId}`}
                  className="rounded-lg border border-slate-300 px-3 py-1 text-sm text-slate-700 hover:bg-slate-50"
                >
                  Results
                </Link>
                <Link
                  href={`/dashboard/teacher/report-card/${c.classId}`}
                  className="rounded-lg border border-slate-300 px-3 py-1 text-sm text-slate-700 hover:bg-slate-50"
                >
                  Report card
                </Link>
              </div>
            </div>
          </div>
        ))}
        {classes.length === 0 && (
          <p className="text-sm text-slate-500">
            You are not assigned to any classes yet.
          </p>
        )}
      </div>
    </div>
  );
}
