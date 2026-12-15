import { redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import {
  getCurrentSession,
  getStudentProfileByUser,
  getStudentClassName,
} from "@/lib/queries";
import ReportCard from "@/components/ReportCard";

export const dynamic = "force-dynamic";

export default async function StudentReportCardPage({
  searchParams,
}: {
  searchParams: Promise<{ termId?: string }>;
}) {
  const session = await verifySession();
  if (!session) redirect("/login");
  if (session.role !== "STUDENT") redirect("/dashboard");

  const sp = await searchParams;
  const current = await getCurrentSession();
  if (!current) {
    return <p className="text-sm text-red-600">No active academic session.</p>;
  }

  const sp2 = await getStudentProfileByUser(session.userId);
  if (!sp2) {
    return <p className="text-sm text-slate-500">No student profile found.</p>;
  }
  const className = await getStudentClassName(sp2.profile.id, current.id);
  if (!className) {
    return (
      <p className="text-sm text-slate-500">
        You are not enrolled in a class this session.
      </p>
    );
  }

  // Resolve the student's class id via enrollment.
  const { db } = await import("@/lib/db");
  const { enrollments, classes } = await import("@/db/schema");
  const { eq } = await import("drizzle-orm");
  const enr = await db
    .select({ classId: classes.id, className: classes.name })
    .from(enrollments)
    .leftJoin(classes, eq(enrollments.classId, classes.id))
    .where(eq(enrollments.studentId, sp2.profile.id))
    .limit(1);
  const classId = enr[0]?.classId;
  if (!classId) {
    return (
      <p className="text-sm text-slate-500">
        You are not enrolled in a class this session.
      </p>
    );
  }

  const termId = sp.termId ?? current.terms[0]?.id ?? "";

  return (
    <div className="max-w-5xl">
      <h1 className="text-lg font-semibold text-slate-900">My report card</h1>
      <p className="mt-1 text-sm text-slate-600">
        Class: <span className="font-medium">{enr[0].className}</span>
      </p>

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
