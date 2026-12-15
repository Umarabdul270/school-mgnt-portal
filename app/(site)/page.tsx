import Link from "next/link";

export default function SiteHomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-slate-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <h1 className="max-w-2xl text-3xl font-bold sm:text-4xl">
            Nurturing learners from Nursery to Secondary
          </h1>
          <p className="mt-4 max-w-xl text-slate-300">
            A caring, disciplined and academically excellent environment where
            every child is known, supported and prepared for the future.
          </p>
          <div className="mt-6 flex gap-3">
            <Link
              href="/apply"
              className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100"
            >
              Apply for Admission
            </Link>
            <Link
              href="/admissions"
              className="rounded-lg border border-slate-500 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Admission Requirements
            </Link>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-xl font-semibold text-slate-900">Why our school</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {[
            {
              title: "Qualified teachers",
              body: "Experienced, committed educators who know every child by name.",
            },
            {
              title: "Complete pathway",
              body: "Nursery, primary and secondary programmes under one roof.",
            },
            {
              title: "Whole-child focus",
              body: "Character, creativity and academics developed together.",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-slate-200 p-5"
            >
              <div className="text-sm font-semibold text-slate-900">
                {f.title}
              </div>
              <p className="mt-2 text-sm text-slate-600">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Announcements */}
      <section className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-900">
              Announcements
            </h2>
            <Link
              href="/news"
              className="text-sm text-slate-600 hover:text-slate-900"
            >
              All news & events →
            </Link>
          </div>
          <p className="mt-3 text-sm text-slate-500">
            School announcements are published on the{" "}
            <Link href="/news" className="underline">
              News & Events
            </Link>{" "}
            page.
          </p>
        </div>
      </section>
    </div>
  );
}
