import Link from "next/link";
import { listOpenVacancies } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function CareersPage() {
  const open = await listOpenVacancies();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900">Careers</h1>
      <p className="mt-2 text-sm text-slate-600">
        We are always looking for qualified, passionate teachers. View our
        current vacancies below and apply online — you will receive a reference
        number to track your application.
      </p>

      <div className="mt-8 space-y-4">
        {open.map((v) => (
          <div
            key={v.id}
            className="rounded-2xl border border-slate-200 p-5 transition hover:border-slate-300 hover:shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  {v.title}
                </h2>
                {v.subjects && (
                  <p className="mt-0.5 text-xs font-medium uppercase tracking-wide text-slate-500">
                    {v.subjects}
                  </p>
                )}
              </div>
              {v.deadline && (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                  Apply by {new Date(v.deadline).toLocaleDateString()}
                </span>
              )}
            </div>
            <p className="mt-3 whitespace-pre-line text-sm text-slate-600">
              {v.description.length > 260
                ? `${v.description.slice(0, 260)}…`
                : v.description}
            </p>
            <Link
              href={`/careers/${v.id}`}
              className="mt-3 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              View & apply
            </Link>
          </div>
        ))}
        {open.length === 0 && (
          <p className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">
            There are no open vacancies at the moment. Check back soon.
          </p>
        )}
      </div>
    </div>
  );
}
