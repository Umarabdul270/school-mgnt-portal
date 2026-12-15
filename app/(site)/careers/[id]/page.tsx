import Link from "next/link";
import { notFound } from "next/navigation";
import { getVacancy } from "@/lib/queries";
import JobApplyForm from "./apply-form";

export const dynamic = "force-dynamic";

export default async function VacancyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const vacancy = await getVacancy(id);
  if (!vacancy) notFound();

  const expired =
    vacancy.deadline !== null &&
    new Date(vacancy.deadline) < new Date(new Date().toDateString());
  const isOpen = vacancy.status === "OPEN" && !expired;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/careers" className="text-sm text-slate-600 underline">
        ← All vacancies
      </Link>

      <h1 className="mt-4 text-2xl font-bold text-slate-900">
        {vacancy.title}
      </h1>
      <div className="mt-2 flex flex-wrap gap-2 text-xs">
        {vacancy.subjects && (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">
            {vacancy.subjects}
          </span>
        )}
        {vacancy.deadline && (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">
            Deadline: {new Date(vacancy.deadline).toLocaleDateString()}
          </span>
        )}
        <span
          className={`rounded-full px-3 py-1 ${
            isOpen ? "bg-green-100 text-green-700" : "bg-slate-200 text-slate-600"
          }`}
        >
          {isOpen ? "Accepting applications" : "Applications closed"}
        </span>
      </div>

      <section className="mt-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Position description
        </h2>
        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
          {vacancy.description}
        </p>
      </section>

      {vacancy.qualifications && (
        <section className="mt-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Minimum qualifications
          </h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
            {vacancy.qualifications}
          </p>
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-slate-900">
          Apply for this position
        </h2>
        {isOpen ? (
          <div className="mt-3">
            <JobApplyForm vacancyId={vacancy.id} />
          </div>
        ) : (
          <p className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
            This position is no longer accepting applications.
          </p>
        )}
      </section>
    </div>
  );
}
