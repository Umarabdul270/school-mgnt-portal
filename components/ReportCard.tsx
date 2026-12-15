import {
  getRoster,
  getClassAssignments,
  getClassResults,
  listAssessmentTypes,
  listGradingScales,
  getClassById,
} from "@/lib/queries";
import { buildClassReportCard, gradeForPercentage } from "@/lib/reports";

export default async function ReportCard({
  classId,
  termId,
}: {
  classId: string;
  termId: string;
}) {
  const classInfo = await getClassById(classId);
  const [roster, assignments, results, assessmentTypes, scales] =
    await Promise.all([
      getRoster(classId),
      getClassAssignments(classId),
      getClassResults(classId, termId),
      listAssessmentTypes(),
      listGradingScales(),
    ]);

  const report = buildClassReportCard(
    roster,
    assignments,
    results,
    assessmentTypes,
    scales,
  );

  if (report.students.length === 0) {
    return (
      <p className="text-sm text-slate-500">
        No enrolled students in this class.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-3 py-2">#</th>
            <th className="px-3 py-2">Adm. No.</th>
            <th className="px-3 py-2">Name</th>
            {assignments.map((a) => (
              <th key={a.assignmentId} className="px-3 py-2 text-center">
                {a.subjectName}
              </th>
            ))}
            <th className="px-3 py-2 text-center">Total</th>
            <th className="px-3 py-2 text-center">Avg %</th>
            <th className="px-3 py-2 text-center">Grade</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {report.students.map((s) => {
            const avgGrade = gradeForPercentage(scales, s.average);
            return (
              <tr key={s.enrollmentId}>
                <td className="px-3 py-2 text-slate-500">{s.position}</td>
                <td className="px-3 py-2 text-slate-500">{s.admissionNo}</td>
                <td className="px-3 py-2 font-medium text-slate-900">
                  {s.lastName}, {s.firstName}
                </td>
                {assignments.map((a) => {
                  const subj = s.subjects.find(
                    (x) => x.subjectName === a.subjectName,
                  );
                  return (
                    <td key={a.assignmentId} className="px-3 py-2 text-center text-slate-700">
                      {subj && subj.max > 0
                        ? `${subj.total}/${subj.max} (${subj.grade})`
                        : "—"}
                    </td>
                  );
                })}
                <td className="px-3 py-2 text-center font-medium text-slate-900">
                  {s.totalScore}
                </td>
                <td className="px-3 py-2 text-center text-slate-700">
                  {s.average}
                </td>
                <td className="px-3 py-2 text-center font-semibold text-slate-900">
                  {avgGrade?.grade ?? "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="px-3 py-2 text-xs text-slate-400">
        Class: {classInfo?.name ?? classId} · {report.students.length} students
      </p>
    </div>
  );
}
