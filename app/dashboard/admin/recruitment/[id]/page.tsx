import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import { isRecruitmentOfficer } from "@/lib/auth/rbac";
import { getTeacherApplicationDetail } from "@/lib/queries";
import { signedUrl } from "@/lib/storage";
import ApplicationStatusForm from "../application-status-form";

export const dynamic = "force-dynamic";

export default async function TeacherApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await verifySession();
  if (!session) redirect("/login");
  if (!isRecruitmentOfficer(session.role)) redirect("/dashboard");

  const { id } = await params;
  const detail = await getTeacherApplicationDetail(id);
  if (!detail) notFound();
  const { app, vacancy } = detail;

  const cvUrl = app.cvPath ? await signedUrl(app.cvPath) : null;
  const certUrls = await Promise.all(
    (app.certificatePaths ?? []).map(async (p) => ({
      path: p,
      url: await signedUrl(p),
    })),
  );
  const photoUrl = app.photoPath ? await signedUrl(app.photoPath) : null;

  const rows: { label: string; value: string | null }[] = [
    { label: "Position", value: vacancy?.title ?? null },
    { label: "Date of birth", value: app.dateOfBirth ? new Date(app.dateOfBirth).toLocaleDateString() : null },
    { label: "Gender", value: app.gender },
    { label: "Phone", value: app.phone },
    { label: "Email", value: app.email },
    { label: "Address", value: app.address },
    { label: "Subject specialisation", value: app.subjectSpecialisation },
    { label: "Qualifications", value: app.qualifications },
    { label: "Certifications", value: app.certifications },
    { label: "Experience", value: app.experienceYears !== null ? `${app.experienceYears} years` : null },
    { label: "Previous institution", value: app.previousInstitution },
    { label: "Referees", value: app.referees },
  ];

  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">
            {app.firstName} {app.lastName}
          </h1>
          <p className="text-sm text-slate-500">
            {app.refNo} · Applied {new Date(app.createdAt).toLocaleDateString()} ·{" "}
            <span className="font-medium text-slate-700">
              {app.status.replace(/_/g, " ")}
            </span>
          </p>
        </div>
        <Link
          href="/dashboard/admin/recruitment"
          className="text-sm text-slate-600 underline hover:text-slate-900"
        >
          Back to recruitment
        </Link>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 p-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Candidate information
          </h2>
          <dl className="mt-3 space-y-2 text-sm">
            {rows.map((r) =>
              r.value ? (
                <div key={r.label} className="flex gap-2">
                  <dt className="w-40 shrink-0 text-slate-500">{r.label}</dt>
                  <dd className="whitespace-pre-line text-slate-800">
                    {r.value}
                  </dd>
                </div>
              ) : null,
            )}
          </dl>
        </section>

        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 p-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Review & status
            </h2>
            <div className="mt-3">
              <ApplicationStatusForm
                applicationId={app.id}
                currentStatus={app.status}
                notes={app.adminNotes}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 p-4">
            <h2 className="text-sm font-semibold text-slate-900">Documents</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li className="flex items-center justify-between">
                <span className="text-slate-600">CV</span>
                {cvUrl ? (
                  <a href={cvUrl} target="_blank" rel="noreferrer" className="text-slate-700 underline">
                    Download
                  </a>
                ) : (
                  <span className="text-slate-400">Not provided</span>
                )}
              </li>
              {certUrls.map((c) => (
                <li key={c.path} className="flex items-center justify-between">
                  <span className="text-slate-600">Certificate</span>
                  {c.url ? (
                    <a href={c.url} target="_blank" rel="noreferrer" className="text-slate-700 underline">
                      View
                    </a>
                  ) : (
                    <span className="text-slate-400">Unavailable</span>
                  )}
                </li>
              ))}
              <li className="flex items-center justify-between">
                <span className="text-slate-600">Passport photograph</span>
                {photoUrl ? (
                  <a href={photoUrl} target="_blank" rel="noreferrer" className="text-slate-700 underline">
                    View
                  </a>
                ) : (
                  <span className="text-slate-400">Not provided</span>
                )}
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
