import { getCurrentSession, listClasses } from "@/lib/queries";
import ApplyForm from "./apply-form";

export const dynamic = "force-dynamic";

export default async function ApplyPage() {
  const current = await getCurrentSession();
  const classes = current ? await listClasses(current.id) : [];

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900">
        Apply for Admission
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Complete the form below to apply for your child. You will receive a
        unique reference number immediately — use it to track your application
        on the Admissions page. Application processing is free during this
        phase.
      </p>

      {!current || classes.length === 0 ? (
        <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Admissions are not open right now — no classes are available for the
          current session. Please check back soon or contact the school office.
        </p>
      ) : (
        <div className="mt-6">
          <ApplyForm classes={classes.map((c) => ({ id: c.id, name: c.name }))} />
        </div>
      )}
    </div>
  );
}
