const SHOTS = [
  { caption: "Morning assembly", tone: "from-sky-200 to-sky-400" },
  { caption: "Reading time", tone: "from-amber-200 to-amber-400" },
  { caption: "Science practical", tone: "from-emerald-200 to-emerald-400" },
  { caption: "Sports day", tone: "from-rose-200 to-rose-400" },
  { caption: "Art & craft", tone: "from-violet-200 to-violet-400" },
  { caption: "Graduation day", tone: "from-indigo-200 to-indigo-400" },
];

export default function GalleryPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900">Gallery</h1>
      <p className="mt-2 text-sm text-slate-600">
        Moments from school life.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SHOTS.map((s) => (
          <figure key={s.caption} className="overflow-hidden rounded-2xl border border-slate-200">
            <div className={`aspect-4/3 bg-gradient-to-br ${s.tone}`} />
            <figcaption className="px-3 py-2 text-xs text-slate-600">
              {s.caption}
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-6 text-xs text-slate-400">
        Photographs are added by the school administration.
      </p>
    </div>
  );
}
