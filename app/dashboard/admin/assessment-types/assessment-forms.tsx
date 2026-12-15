"use client";

import { useActionState } from "react";
import {
  createAssessmentType,
  createGradingScale,
  type ActionState,
} from "@/app/actions/assessment-config";

const field =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10";
const label = "block text-sm font-medium text-slate-700";

export function AssessmentTypeForm() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    createAssessmentType,
    undefined,
  );
  return (
    <form action={formAction} className="space-y-3">
      <div>
        <label className={label} htmlFor="at-name">
          Name
        </label>
        <input
          id="at-name"
          name="name"
          required
          placeholder="e.g. Continuous Assessment"
          className={field}
        />
      </div>
      <div>
        <label className={label} htmlFor="at-max">
          Max score
        </label>
        <input
          id="at-max"
          name="maxScore"
          type="number"
          step="0.01"
          min="0.01"
          required
          placeholder="40"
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
        {pending ? "Adding…" : "Add assessment type"}
      </button>
    </form>
  );
}

export function GradingScaleForm() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    createGradingScale,
    undefined,
  );
  return (
    <form action={formAction} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={label} htmlFor="gs-grade">
            Grade
          </label>
          <input id="gs-grade" name="grade" required placeholder="A" className={field} />
        </div>
        <div>
          <label className={label} htmlFor="gs-points">
            Points
          </label>
          <input
            id="gs-points"
            name="points"
            type="number"
            min="0"
            defaultValue="0"
            className={field}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={label} htmlFor="gs-min">
            Min %
          </label>
          <input
            id="gs-min"
            name="minScore"
            type="number"
            min="0"
            max="100"
            required
            placeholder="70"
            className={field}
          />
        </div>
        <div>
          <label className={label} htmlFor="gs-max">
            Max %
          </label>
          <input
            id="gs-max"
            name="maxScore"
            type="number"
            min="0"
            max="100"
            required
            placeholder="100"
            className={field}
          />
        </div>
      </div>
      <div>
        <label className={label} htmlFor="gs-remark">
          Remark
        </label>
        <input id="gs-remark" name="remark" placeholder="Excellent" className={field} />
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
        {pending ? "Adding…" : "Add grade band"}
      </button>
    </form>
  );
}
