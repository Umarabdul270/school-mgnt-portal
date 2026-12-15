const MEMBERS = [
  {
    name: "Proprietor",
    role: "Proprietor / Board Chair",
    bio: "Provides strategic direction and stewardship for the school, ensuring its values and standards are upheld.",
  },
  {
    name: "Headteacher",
    role: "Head of School",
    bio: "Leads academic and pastoral life across nursery, primary and secondary, supporting teachers and families.",
  },
  {
    name: "Bursar",
    role: "Administration & Finance",
    bio: "Manages school administration, fees and records with transparency and care.",
  },
];

export default function ManagementPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900">Management</h1>
      <p className="mt-2 text-sm text-slate-600">
        The people who guide our school.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {MEMBERS.map((m) => (
          <div
            key={m.name}
            className="rounded-2xl border border-slate-200 p-5 text-center"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-200 text-xl font-bold text-slate-500">
              {m.name.charAt(0)}
            </div>
            <div className="mt-3 text-sm font-semibold text-slate-900">
              {m.name}
            </div>
            <div className="text-xs text-slate-500">{m.role}</div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {m.bio}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
