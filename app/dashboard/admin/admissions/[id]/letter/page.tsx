import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import { isAdmissionOfficer } from "@/lib/auth/rbac";
import { getApplicationDetail } from "@/lib/queries";
import PrintButton from "./print-button";

export const dynamic = "force-dynamic";

export default async function AdmissionLetterPage({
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
  const { app, className } = detail;

  if (app.status !== "APPROVED" && app.status !== "ENROLLED") {
    redirect(`/dashboard/admin/admissions/${app.id}`);
  }

  const schoolName = process.env.NEXT_PUBLIC_APP_NAME ?? "School Management Portal";
  const today = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="max-w-3xl">
      <div className="mb-4 flex items-center justify-between print:hidden">
        <Link
          href={`/dashboard/admin/admissions/${app.id}`}
          className="text-sm text-slate-600 underline"
        >
          Back to application
        </Link>
        <PrintButton />
      </div>

      <article className="rounded-2xl border border-slate-200 bg-white p-10 text-slate-800 shadow-sm">
        <header className="border-b-2 border-slate-900 pb-4 text-center">
          <h1 className="text-xl font-bold uppercase tracking-wide text-slate-900">
            {schoolName}
          </h1>
          <p className="mt-1 text-sm text-slate-500">Official Admission Letter</p>
        </header>

        <p className="mt-6 text-sm text-slate-500">Date: {today}</p>

        <p className="mt-4 text-sm">
          Reference: <strong>{app.refNo}</strong>
        </p>

        <p className="mt-6">
          Dear {app.guardianFirstName} {app.guardianLastName},
        </p>

        <p className="mt-4 leading-relaxed">
          We are pleased to inform you that the admission application for{" "}
          <strong>
            {app.childFirstName} {app.childLastName}
          </strong>{" "}
          has been <strong>approved</strong>. Your child has been offered a
          place in <strong>{className ?? "the school"}</strong> for the current
          academic session.
        </p>

        <p className="mt-4 leading-relaxed">
          {app.status === "ENROLLED"
            ? "The student registration has been completed and an admission number has been issued. Please collect the student's login details from the school office."
            : "Please complete the registration process at the school office within two weeks of this letter to confirm the place, including payment of any applicable fees and submission of original documents."}
        </p>

        <p className="mt-4 leading-relaxed">
          We look forward to welcoming {app.childFirstName} into our school
          community.
        </p>

        <div className="mt-10 flex justify-between text-sm">
          <div>
            <div className="mb-16 w-48 border-t border-slate-400 pt-1">
              Admissions Officer
            </div>
          </div>
          <div className="text-right">
            <div className="mb-16 w-48 border-t border-slate-400 pt-1">
              Headteacher
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
