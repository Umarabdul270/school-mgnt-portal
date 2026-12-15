import { redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import { isAdmin } from "@/lib/auth/rbac";
import {
  getCurrentSession,
  getTeacherProfileId,
  getTeacherAssignments,
  getRoster,
  getResultsForAssignmentTerm,
  listAssessmentTypes,
  listClasses,
} from "@/lib/queries";
import { db } from "@/lib/db";
import { subjectAssignments, subjects, classes as classTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import ResultsPicker from "./results-picker";
import ResultsForm from "./results-form";

export const dynamic = "force-dynamic";

type ResultsSearch = {
  classId?: string;
  assignmentId?: string;
  termId?: string;
};

type AssignmentRow = {
  assignmentId: string;
  classId: string;
  className: string;
  subjectName: string;
};

export default async function ResultsPage({
  searchParams,
}: {
  searchParams: Promise<ResultsSearch>;
}) {
  const session = await verifySession();
  if (!session) redirect("/login");
  if (!(isAdmin(session.role) || session.role === "TEACHER"))
    redirect("/dashboard");

  const current = await getCurrentSession();
  if (!current) {
    return <p className="text-sm text-red-600">No active academic session.</p>;
  }

  let assignments: AssignmentRow[] = [];
  let classOptions: { id: string; name: string }[] = [];

  if (session.role === "TEACHER") {
    const teacherId = await getTeacherProfileId(session.userId);
    if (!teacherId)
      return <p className="text-sm text-red-600">No teacher profile.</p>;
    const a = await getTeacherAssignments(teacherId, current.id);
    assignments = a;
    const map = new Map(a.map((x) => [x.classId, x.className]));
    classOptions = Array.from(map, ([id, name]) => ({ id, name }));
  } else {
    const cls = await listClasses(current.id);
    classOptions = cls.map((c) => ({ id: c.id, name: c.name }));
    const rows = await db
      .select({
        assignmentId: subjectAssignments.id,
        classId: classTable.id,
        className: classTable.name,
        subjectName: subjects.name,
      })
      .from(subjectAssignments)
      .innerJoin(subjects, eq(subjectAssignments.subjectId, subjects.id))
      .innerJoin(classTable, eq(subjectAssignments.classId, classTable.id))
      .where(eq(subjectAssignments.sessionId, current.id));
    assignments = rows;
  }

  const sp = await searchParams;
  const selectedAssignment = assignments.find(
    (a) => a.assignmentId === sp.assignmentId,
  );
  const classId = selectedAssignment?.classId ?? sp.classId ?? "";
  const assignmentId = sp.assignmentId ?? "";
  const termId = sp.termId ?? "";

  let roster: { enrollmentId: string; studentId: string; name: string }[] = [];
  let assessments: { id: string; name: string; maxScore: number }[] = [];
  let existing: Record<string, string> = {};

  if (assignmentId && termId && classId) {
    const rows = await getRoster(classId);
    roster = rows.map((r) => ({
      enrollmentId: r.enrollmentId,
      studentId: r.studentId,
      name: `${r.lastName}, ${r.firstName}`,
    }));
    const ats = await listAssessmentTypes();
    assessments = ats.map((a) => ({
      id: a.id,
      name: a.name,
      maxScore: Number(a.maxScore),
    }));
    const results = await getResultsForAssignmentTerm(assignmentId, termId);
    existing = Object.fromEntries(
      results.map((r) => [
        `${r.enrollmentId}__${r.assessmentTypeId}`,
        String(r.score),
      ]),
    );
  }

  return (
    <div className="max-w-5xl">
      <h1 className="text-lg font-semibold text-slate-900">Enter results</h1>
      <p className="mt-1 text-sm text-slate-600">
        Record scores per student for a subject, class and term.
      </p>

      <div className="mt-4">
        <ResultsPicker
          classes={classOptions}
          assignments={assignments}
          terms={current.terms}
          selected={{ classId, assignmentId, termId }}
        />
      </div>

      {assignmentId && termId ? (
        roster.length > 0 ? (
          <div className="mt-6">
            <ResultsForm
              assignmentId={assignmentId}
              termId={termId}
              roster={roster}
              assessments={assessments}
              existing={existing}
            />
          </div>
        ) : (
          <p className="mt-6 text-sm text-slate-500">
            This class has no enrolled students.
          </p>
        )
      ) : (
        <p className="mt-6 text-sm text-slate-500">
          Select a class, subject and term to begin.
        </p>
      )}
    </div>
  );
}
