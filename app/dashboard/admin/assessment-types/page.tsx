import { redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import { isAdmin } from "@/lib/auth/rbac";
import { listAssessmentTypes, listGradingScales } from "@/lib/queries";
import { AssessmentTypeForm, GradingScaleForm } from "./assessment-forms";

export const dynamic = "force-dynamic";

export default async function AssessmentTypesPage() {
  const session = await verifySession();
  if (!session) redirect("/login");
  if (!isAdmin(session.role)) redirect("/dashboard");

  const [assessmentTypes, gradingScales] = await Promise.all([
    listAssessmentTypes(),
    listGradingScales(),
  ]);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Assessment types
          </h2>
          <p className="mb-3 text-sm text-slate-500">
            Raw-mark components that sum to a subject total (e.g. CA 40 + Exam
            60).
          </p>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <AssessmentTypeForm />
          </div>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <tbody className="divide-y divide-slate-100">
                {assessmentTypes.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-2 font-medium text-slate-900">
                      {a.name}
                    </td>
                    <td className="px-4 py-2 text-slate-500">
                      max {a.maxScore}
                    </td>
                  </tr>
                ))}
                {assessmentTypes.length === 0 && (
                  <tr>
                    <td className="px-4 py-6 text-center text-slate-400">
                      None yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Grading scale
          </h2>
          <p className="mb-3 text-sm text-slate-500">
            Percentage bands → grade, remark and points.
          </p>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <GradingScaleForm />
          </div>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2">Grade</th>
                  <th className="px-4 py-2">Range</th>
                  <th className="px-4 py-2">Remark</th>
                  <th className="px-4 py-2">Pts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {gradingScales.map((g) => (
                  <tr key={g.id}>
                    <td className="px-4 py-2 font-medium text-slate-900">
                      {g.grade}
                    </td>
                    <td className="px-4 py-2 text-slate-500">
                      {g.minScore}–{g.maxScore}
                    </td>
                    <td className="px-4 py-2 text-slate-500">{g.remark}</td>
                    <td className="px-4 py-2 text-slate-500">{g.points}</td>
                  </tr>
                ))}
                {gradingScales.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-6 text-center text-slate-400"
                    >
                      None yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
