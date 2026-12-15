"use client";

import { useActionState } from "react";
import { createStudent, type ActionState } from "@/app/actions/students";

const field =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10";
const label = "block text-sm font-medium text-slate-700";

export default function StudentForm() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    createStudent,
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
          <label className={label} htmlFor="admissionNo">
            Admission No.
          </label>
          <input
            id="admissionNo"
            name="admissionNo"
            required
            className={field}
          />
        </div>
        <div>
          <label className={label} htmlFor="gender">
            Gender
          </label>
          <select id="gender" name="gender" className={field} defaultValue="">
            <option value="">—</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={label} htmlFor="dateOfBirth">
            Date of birth
          </label>
          <input id="dateOfBirth" name="dateOfBirth" type="date" className={field} />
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
        {pending ? "Adding…" : "Add student"}
      </button>
    </form>
  );
}
