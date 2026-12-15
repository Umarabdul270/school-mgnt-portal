import { redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import { isAdmin } from "@/lib/auth/rbac";
import {
  getCurrentSession,
  getTeacherProfileId,
  getTeacherAssignments,
  getClassById,
} from "@/lib/queries";
import ReportCard from "@/components/ReportCard";

export const dynamic = "force-dynamic";

export default async function TeacherReportCardPage({
  params,
  searchParams,
}: {
  params: Promise<{ classId: string }>;
  searchParams: Promise<{ termId?: string }>;
}) {
  const session = await verifySession();
  if (!session) redirect("/login");
  if (!(isAdmin(session.role) || session.role === "TEACHER"))
    redirect("/dashboard");

  const { classId } = await params;
  const sp = await searchParams;

  // Authorize: teacher must be assigned to this class (admin: any).
  if (session.role === "TEACHER") {
    const teacherId = await getTeacherProfileId(session.userId);
    if (!teacherId) redirect("/dashboard/teacher");
    const assignments = await getTeacherAssignments(teacherId, (await getCurrentSession())?.id ?? "");
    if (!assignments.some((a) => a.classId === classId)) redirect("/dashboard/teacher");
  }

  const current = await getCurrentSession();
  if (!current) {
    return <p className="text-sm text-red-600">No active academic session.</p>;
  }

  // Validate the class exists and belongs to this session.
  const classInfo = await getClassById(classId);
  if (!classInfo || classInfo.sessionId !== current.id) redirect("/dashboard/teacher");

  const termId = sp.termId ?? current.terms[0]?.id ?? "";

  return (
    <div className="max-w-5xl">
      <h1 className="text-lg font-semibold text-slate-900">
        Report card — {classInfo.name}
      </h1>

      <form method="get" className="mt-4 flex items-end gap-3">
        <div>
          <label className="block text-sm font-medium text-slate-700">Term</label>
          <select
            name="termId"
            defaultValue={termId}
            className="mt-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {current.terms.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          View
        </button>
      </form>

      <div className="mt-6">
        {termId ? (
          <ReportCard classId={classId} termId={termId} />
        ) : (
          <p className="text-sm text-slate-500">No terms defined.</p>
        )}
      </div>
    </div>
  );
}
