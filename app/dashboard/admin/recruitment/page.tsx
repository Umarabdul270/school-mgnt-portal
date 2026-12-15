import Link from "next/link";
import { redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import { isRecruitmentOfficer } from "@/lib/auth/rbac";
import { listTeacherApplications, listVacanciesAll } from "@/lib/queries";
import VacancySection from "./vacancy-section";
import ApplicationStatusForm from "./application-status-form";

export const dynamic = "force-dynamic";

const STATUSES = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "SHORTLISTED",
  "INTERVIEW_SCHEDULED",
  "SELECTED",
  "UNSUCCESSFUL",
  "WITHDRAWN",
];

const STATUS_STYLES: Record<string, string> = {
  SUBMITTED: "bg-slate-100 text-slate-700",
  UNDER_REVIEW: "bg-blue-100 text-blue-700",
  SHORTLISTED: "bg-violet-100 text-violet-700",
  INTERVIEW_SCHEDULED: "bg-amber-100 text-amber-800",
  SELECTED: "bg-green-100 text-green-700",
  UNSUCCESSFUL: "bg-red-100 text-red-700",
  WITHDRAWN: "bg-slate-200 text-slate-600",
};

export default async function RecruitmentPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; vacancyId?: string }>;
}) {
  const session = await verifySession();
  if (!session) redirect("/login");
  if (!isRecruitmentOfficer(session.role)) redirect("/dashboard");

  const sp = await searchParams;
  const status = sp.status && STATUSES.includes(sp.status) ? sp.status : undefined;
  const vacancyId = sp.vacancyId || undefined;

  const [vacancies, applications] = await Promise.all([
    listVacanciesAll(),
    listTeacherApplications({ status, vacancyId }),
  ]);

  return (
    <div className="max-w-5xl">
      <h1 className="text-lg font-semibold text-slate-900">Recruitment</h1>
      <p className="mt-1 text-sm text-slate-600">
        Publish vacancies and manage teacher applications.
      </p>

      <div className="mt-6">
        <VacancySection vacancies={vacancies} />
      </div>

      <section className="mt-8">
        <h2 className="text-base font-semibold text-slate-900">
          Applications
        </h2>

        <form method="get" className="mt-3 flex flex-wrap gap-2">
          <select
            name="status"
            defaultValue={status ?? ""}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, " ")}
              </option>
            ))}
          </select>
          <select
            name="vacancyId"
            defaultValue={vacancyId ?? ""}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All positions</option>
            {vacancies.map((v) => (
              <option key={v.id} value={v.id}>
                {v.title}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Filter
          </button>
        </form>

        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Candidate</th>
                <th className="px-4 py-3">Position</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Applied</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {applications.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link
                      href={`/dashboard/admin/recruitment/${a.id}`}
                      className="font-medium text-slate-900 underline-offset-2 hover:underline"
                    >
                      {a.refNo}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {a.name}
                    <div className="text-xs text-slate-400">{a.email}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{a.vacancyTitle}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        STATUS_STYLES[a.status] ?? "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {a.status.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {new Date(a.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
              {applications.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-slate-400"
                  >
                    No applications found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
