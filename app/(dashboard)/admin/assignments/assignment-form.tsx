"use client";

import { useActionState } from "react";
import { assignTeacher, type ActionState } from "@/app/actions/assignments";

const field =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10";
const label = "block text-sm font-medium text-slate-700";

type Option = { id: string; name: string };

export default function AssignmentForm({
  teachers,
  subjects,
  classes,
}: {
  teachers: Option[];
  subjects: Option[];
  classes: Option[];
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    assignTeacher,
    undefined,
  );

  return (
    <form action={formAction} className="space-y-3">
      <div>
        <label className={label} htmlFor="teacherId">
          Teacher
        </label>
        <select id="teacherId" name="teacherId" required className={field} defaultValue="">
          <option value="" disabled>
            Select teacher…
          </option>
          {teachers.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={label} htmlFor="subjectId">
          Subject
        </label>
        <select id="subjectId" name="subjectId" required className={field} defaultValue="">
          <option value="" disabled>
            Select subject…
          </option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={label} htmlFor="classId">
          Class
        </label>
        <select id="classId" name="classId" required className={field} defaultValue="">
          <option value="" disabled>
            Select class…
          </option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {state?.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state?.success && (
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
          {state.success}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-60"
      >
        {pending ? "Assigning…" : "Assign teacher"}
      </button>
    </form>
  );
}
