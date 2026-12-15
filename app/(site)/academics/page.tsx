const PROGRAMMES = [
  {
    level: "Nursery",
    ages: "Ages 2 – 5",
    body: "A play-based beginning: language, numbers, motor skills and social habits in a warm, secure setting. Our nursery builds the foundation for primary school with gentle structure and lots of encouragement.",
  },
  {
    level: "Primary",
    ages: "Ages 5 – 11",
    body: "Core literacy, numeracy and science taught with clarity and practice, alongside creative arts, ICT and physical education. Pupils sit common assessments and build the study habits they will carry forward.",
  },
  {
    level: "Secondary",
    ages: "Ages 11 – 17",
    body: "Subject-specialist teaching across the sciences, humanities and languages, preparing students for public examinations and for life — with guidance, leadership opportunities and career counselling.",
  },
];

export default function AcademicsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900">Academics</h1>
      <p className="mt-2 text-sm text-slate-600">
        A complete pathway from first steps to final examinations.
      </p>

      <div className="mt-8 space-y-4">
        {PROGRAMMES.map((p) => (
          <div
            key={p.level}
            className="rounded-2xl border border-slate-200 p-5"
          >
            <div className="flex items-baseline justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                {p.level}
              </h2>
              <span className="text-xs text-slate-500">{p.ages}</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {p.body}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
