import { getApplicationByRef } from "@/lib/queries";

export const dynamic = "force-dynamic";

const STATUS_FLOW = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "ADDITIONAL_INFO_REQUIRED",
  "APPROVED",
  "REJECTED",
  "ENROLLED",
] as const;

const STATUS_LABELS: Record<string, string> = {
  SUBMITTED: "Submitted — application received",
  UNDER_REVIEW: "Under review — administrator is assessing your application",
  ADDITIONAL_INFO_REQUIRED: "Additional information required — contact the school office",
  APPROVED: "Approved — admission granted",
  REJECTED: "Unsuccessful — application not granted",
  ENROLLED: "Enrolled — student registration completed",
};

const STATUS_RANK: Record<string, number> = {
  SUBMITTED: 0,
  UNDER_REVIEW: 1,
  ADDITIONAL_INFO_REQUIRED: 2,
  APPROVED: 3,
  ENROLLED: 4,
  REJECTED: 3,
};

export default async function AdmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const sp = await searchParams;
  const ref = (sp.ref ?? "").trim();
  const application = ref ? await getApplicationByRef(ref) : null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900">Admissions</h1>

      <section className="mt-6">
        <h2 className="text-lg font-semibold text-slate-900">
          Admission requirements
        </h2>
        <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-600">
          <li>Completed online application (or in-person at the school office)</li>
          <li>Child&rsquo;s birth certificate or age declaration</li>
          <li>Passport photograph</li>
          <li>Previous school report (where applicable)</li>
          <li>Guardian&rsquo;s contact details and valid phone number</li>
        </ul>
      </section>

      <section className="mt-6">
        <h2 className="text-lg font-semibold text-slate-900">
          Admission procedure
        </h2>
        <ol className="mt-2 list-inside list-decimal space-y-1 text-sm text-slate-600">
          <li>
            Submit the{" "}
            <a href="/apply" className="underline">
              online application
            </a>{" "}
            and note your reference number
          </li>
          <li>The admissions office reviews your application</li>
          <li>You may be asked for additional information</li>
          <li>An admission decision is communicated to you</li>
          <li>On approval, the child is registered and given an admission number</li>
        </ol>
      </section>

      {/* Tracking */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-5">
        <h2 className="text-lg font-semibold text-slate-900">
          Track your application
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Enter the reference number you received when applying
          (e.g. APP/2026/0001).
        </p>
        <form method="get" className="mt-3 flex gap-2">
          <input
            type="text"
            name="ref"
            defaultValue={ref}
            placeholder="APP/2026/0001"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Track
          </button>
        </form>

        {ref && (
          <div className="mt-4">
            {!application ? (
              <p className="text-sm text-red-600">
                No application found for reference &ldquo;{ref}&rdquo;.
              </p>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {application.childFirstName} {application.childLastName}
                    </div>
                    <div className="text-xs text-slate-500">
                      {application.refNo} · Applied for {application.className}
                    </div>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                    {application.status.replace(/_/g, " ")}
                  </span>
                </div>

                <ol className="mt-4 space-y-2">
                  {STATUS_FLOW.filter(
                    (s) =>
                      s !== "REJECTED" ||
                      application.status === "REJECTED",
                  ).map((s) => {
                    const rank = STATUS_RANK[s] ?? 0;
                    const currentRank =
                      STATUS_RANK[application.status] ?? 0;
                    const isRejected = application.status === "REJECTED";
                    const reached = isRejected
                      ? s === "SUBMITTED" || s === "REJECTED"
                      : rank <= currentRank;
                    return (
                      <li key={s} className="flex items-start gap-2 text-sm">
                        <span
                          className={`mt-0.5 inline-block h-3 w-3 shrink-0 rounded-full ${
                            reached ? "bg-slate-900" : "bg-slate-200"
                          }`}
                        />
                        <span
                          className={
                            reached ? "text-slate-800" : "text-slate-400"
                          }
                        >
                          {STATUS_LABELS[s]}
                        </span>
                      </li>
                    );
                  })}
                </ol>

                {application.adminNotes && (
                  <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
                    Note from admissions: {application.adminNotes}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
