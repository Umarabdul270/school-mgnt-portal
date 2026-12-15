import { redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import { isAdmin } from "@/lib/auth/rbac";
import { listSubjects } from "@/lib/queries";
import SubjectForm from "./subject-form";

export const dynamic = "force-dynamic";

export default async function SubjectsPage() {
  const session = await verifySession();
  if (!session) redirect("/login");
  if (!isAdmin(session.role)) redirect("/dashboard");

  const subjects = await listSubjects();

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-1">
        <h2 className="text-sm font-semibold text-slate-900">Add subject</h2>
        <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-4">
          <SubjectForm />
        </div>
      </div>
      <div className="lg:col-span-2">
        <h2 className="text-sm font-semibold text-slate-900">
          Subjects ({subjects.length})
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {subjects.map((s) => (
            <span
              key={s.id}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-sm text-slate-700"
            >
              {s.name}
              {s.code ? (
                <span className="ml-1 text-slate-400">({s.code})</span>
              ) : null}
            </span>
          ))}
          {subjects.length === 0 && (
            <span className="text-sm text-slate-400">No subjects yet.</span>
          )}
        </div>
      </div>
    </div>
  );
}
