"use client";

import { useActionState } from "react";
import { createTeacher, type ActionState } from "@/app/actions/teachers";

const field =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10";
const label = "block text-sm font-medium text-slate-700";

export default function TeacherForm() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    createTeacher,
    undefined,
  );

  return (
    <form action={formAction} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={label} htmlFor="firstName">
            First name
          </label>
          <input id="firstName" name="firstName" required className={field} />
        </div>
        <div>
          <label className={label} htmlFor="lastName">
            Last name
          </label>
          <input id="lastName" name="lastName" required className={field} />
        </div>
      </div>
      <div>
        <label className={label} htmlFor="email">
          Email
        </label>
        <input id="email" name="email" type="email" required className={field} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={label} htmlFor="employeeNo">
            Employee No.
          </label>
          <input id="employeeNo" name="employeeNo" className={field} />
        </div>
        <div>
          <label className={label} htmlFor="qualification">
            Qualification
          </label>
          <input id="qualification" name="qualification" className={field} />
        </div>
      </div>
      <div>
        <label className={label} htmlFor="password">
          Password (optional)
        </label>
        <input
          id="password"
          name="password"
          type="text"
          placeholder="Default: ChangeMe123!"
          className={field}
        />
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
        {pending ? "Adding…" : "Add teacher"}
      </button>
    </form>
  );
}
