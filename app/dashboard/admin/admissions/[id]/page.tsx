import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import { isAdmissionOfficer } from "@/lib/auth/rbac";
import { getApplicationDetail } from "@/lib/queries";
import { signedUrl } from "@/lib/storage";
import { StatusActions, VerifyDocButton } from "./actions";

export const dynamic = "force-dynamic";

const DOC_LABELS: Record<string, string> = {
  BIRTH_CERTIFICATE: "Birth certificate",
  PREVIOUS_REPORT: "Previous school report",
  PASSPORT_PHOTO: "Passport photograph",
  OTHER: "Supporting document",
};

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await verifySession();
  if (!session) redirect("/login");
  if (!isAdmissionOfficer(session.role)) redirect("/dashboard");

  const { id } = await params;
  const detail = await getApplicationDetail(id);
  if (!detail) notFound();
  const { app, docs, className, levelName } = detail;

  const docsWithUrls = await Promise.all(
    docs.map(async (d) => ({ ...d, url: await signedUrl(d.filePath) })),
  );

  const rows: { label: string; value: string | null }[] = [
    { label: "Child's name", value: `${app.childFirstName} ${app.childLastName}` },
    { label: "Date of birth", value: new Date(app.childDob).toLocaleDateString() },
    { label: "Gender", value: app.gender },
    { label: "Applying for", value: className ? `${className} (${levelName ?? ""})`.trim() : null },
    { label: "Previous school", value: app.previousSchool },
    { label: "Guardian", value: `${app.guardianFirstName} ${app.guardianLastName} (${app.guardianRelationship})` },
    { label: "Phone", value: app.guardianPhone },
    { label: "Alt. phone", value: app.guardianAltPhone },
    { label: "Email", value: app.guardianEmail },
    { label: "Address", value: app.guardianAddress },
    { label: "Emergency contact", value: app.emergencyContact },
  ];

  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">
            {app.childFirstName} {app.childLastName}
          </h1>
          <p className="text-sm text-slate-500">
            {app.refNo} · Submitted{" "}
            {new Date(app.createdAt).toLocaleDateString()} ·{" "}
            <span className="font-medium text-slate-700">
              {app.status.replace(/_/g, " ")}
            </span>
          </p>
        </div>
        <div className="flex gap-3 text-sm">
          <Link
            href="/dashboard/admin/admissions"
            className="text-slate-600 underline hover:text-slate-900"
          >
            Back to list
          </Link>
          {(app.status === "APPROVED" || app.status === "ENROLLED") && (
            <Link
              href={`/dashboard/admin/admissions/${app.id}/letter`}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-50"
            >
              Admission letter
            </Link>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 p-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Application information
          </h2>
          <dl className="mt-3 space-y-2 text-sm">
            {rows.map((r) =>
              r.value ? (
                <div key={r.label} className="flex gap-2">
                  <dt className="w-36 shrink-0 text-slate-500">{r.label}</dt>
                  <dd className="text-slate-800">{r.value}</dd>
                </div>
              ) : null,
            )}
          </dl>
        </section>

        <section className="rounded-2xl border border-slate-200 p-4">
          <h2 className="text-sm font-semibold text-slate-900">Review</h2>
          <div className="mt-3">
            <StatusActions
              applicationId={app.id}
              currentStatus={app.status}
              notes={app.adminNotes}
            />
          </div>
          {app.enrolledStudentId && (
            <p className="mt-3 text-sm text-green-700">
              Converted to student record.{" "}
              <Link
                href="/dashboard/admin/students"
                className="underline"
              >
                View students
              </Link>
            </p>
          )}
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-slate-200 p-4">
        <h2 className="text-sm font-semibold text-slate-900">
          Submitted documents
        </h2>
        {docsWithUrls.length === 0 ? (
          <p className="mt-2 text-sm text-slate-400">
            No documents were uploaded with this application.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {docsWithUrls.map((d) => (
              <li
                key={d.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 px-3 py-2 text-sm"
              >
                <div>
                  <span className="font-medium text-slate-800">
                    {DOC_LABELS[d.docType] ?? d.docType}
                  </span>
                  <span className="ml-2 text-slate-400">{d.originalName}</span>
                </div>
                <div className="flex items-center gap-3">
                  {d.url ? (
                    <a
                      href={d.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-600 underline"
                    >
                      View
                    </a>
                  ) : (
                    <span className="text-xs text-slate-400">
                      Unavailable
                    </span>
                  )}
                  {d.verified ? (
                    <span className="text-xs font-medium text-green-700">
                      ✓ Verified
                    </span>
                  ) : (
                    <VerifyDocButton docId={d.id} />
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
