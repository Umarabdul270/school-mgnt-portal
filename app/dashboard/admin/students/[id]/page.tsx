import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import { isAdmissionOfficer } from "@/lib/auth/rbac";
import { getStudentProfileDetail } from "@/lib/queries";
import { signedUrl } from "@/lib/storage";
import StatusForm from "./status-form";

export const dynamic = "force-dynamic";

export default async function StudentProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await verifySession();
  if (!session) redirect("/login");
  if (!isAdmissionOfficer(session.role)) redirect("/dashboard");

  const { id } = await params;
  const detail = await getStudentProfileDetail(id);
  if (!detail) notFound();
  const { profile, user, history } = detail;

  const photoUrl = profile.photoPath ? await signedUrl(profile.photoPath) : null;

  const info: { label: string; value: string | null }[] = [
    { label: "Admission number", value: profile.admissionNo },
    { label: "Status", value: profile.status },
    { label: "Date of birth", value: profile.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString() : null },
    { label: "Gender", value: profile.gender },
    { label: "Address", value: profile.address },
    { label: "Admission date", value: profile.admissionDate },
    { label: "Previous school", value: profile.previousSchool },
    { label: "Login email", value: user?.email ?? null },
    { label: "Father", value: profile.fatherName },
    { label: "Mother", value: profile.motherName },
    { label: "Guardian", value: profile.guardianName },
    { label: "Guardian phone", value: profile.guardianPhone },
    { label: "Alt. phone", value: profile.altPhone },
    { label: "Guardian email", value: profile.guardianEmail },
    { label: "Guardian address", value: profile.guardianAddress },
    { label: "Emergency contact", value: profile.emergencyContact },
    { label: "Medical notes", value: profile.medicalNotes },
  ];

  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-4">
          {photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoUrl}
              alt=""
              className="h-16 w-16 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-200 text-xl font-bold text-slate-500">
              {user?.firstName?.charAt(0) ?? "?"}
            </div>
          )}
          <div>
            <h1 className="text-lg font-semibold text-slate-900">
              {user?.firstName} {user?.lastName}
            </h1>
            <p className="text-sm text-slate-500">{profile.admissionNo}</p>
          </div>
        </div>
        <Link
          href="/dashboard/admin/students"
          className="text-sm text-slate-600 underline"
        >
          Back to students
        </Link>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 p-4 lg:col-span-2">
          <h2 className="text-sm font-semibold text-slate-900">
            Student record
          </h2>
          <dl className="mt-3 space-y-2 text-sm">
            {info
              .filter((r) => r.value)
              .map((r) => (
                <div key={r.label} className="flex gap-2">
                  <dt className="w-40 shrink-0 text-slate-500">{r.label}</dt>
                  <dd className="whitespace-pre-line text-slate-800">
                    {r.value}
                  </dd>
                </div>
              ))}
          </dl>
        </section>

        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 p-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Student status
            </h2>
            <div className="mt-3">
              <StatusForm studentId={profile.id} current={profile.status} />
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 p-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Academic history
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {history.map((h) => (
                <li
                  key={`${h.sessionId}-${h.className}`}
                  className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2"
                >
                  <span className="text-slate-700">{h.className ?? "—"}</span>
                  <span className="text-xs text-slate-500">{h.sessionName}</span>
                </li>
              ))}
              {history.length === 0 && (
                <li className="text-sm text-slate-400">
                  No enrollments yet — assign a class from the Enrollment page.
                </li>
              )}
            </ul>
            <p className="mt-3 text-xs text-slate-400">
              Records from previous sessions are retained when a student is
              promoted.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
