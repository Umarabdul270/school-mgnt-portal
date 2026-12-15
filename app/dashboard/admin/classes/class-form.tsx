"use client";

import { useActionState } from "react";
import { createClass, type ActionState } from "@/app/actions/classes";

const field =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10";
const label = "block text-sm font-medium text-slate-700";

type Level = { id: string; name: string };

export default function ClassForm({ levels }: { levels: Level[] }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    createClass,
    undefined,
  );

  return (
    <form action={formAction} className="space-y-3">
      <div>
        <label className={label} htmlFor="name">
          Class name
        </label>
        <input
          id="name"
          name="name"
          required
          placeholder="e.g. JSS 1A"
          className={field}
        />
      </div>
      <div>
        <label className={label} htmlFor="levelId">
          Level
        </label>
        <select id="levelId" name="levelId" required className={field} defaultValue="">
          <option value="" disabled>
            Select level…
          </option>
          {levels.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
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
        {pending ? "Adding…" : "Add class"}
      </button>
    </form>
  );
}
