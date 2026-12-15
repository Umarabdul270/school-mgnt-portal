"use client";

import { useActionState } from "react";
import { enterResults } from "@/app/actions/results";
import type { ActionState } from "@/lib/action-types";

type RosterEntry = { enrollmentId: string; studentId: string; name: string };
type Assessment = { id: string; name: string; maxScore: number };

export default function ResultsForm({
  assignmentId,
  termId,
  roster,
  assessments,
  existing,
}: {
  assignmentId: string;
  termId: string;
  roster: RosterEntry[];
  assessments: Assessment[];
  existing: Record<string, string>; // key `${enrollmentId}__${assessmentTypeId}` -> score
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    enterResults,
    undefined,
  );

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="assignmentId" value={assignmentId} />
      <input type="hidden" name="termId" value={termId} />

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-2">Student</th>
              {assessments.map((a) => (
                <th key={a.id} className="px-3 py-2 text-center">
                  {a.name}
                  <span className="block font-normal normal-case text-slate-400">
                    /{a.maxScore}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {roster.map((s) => (
              <tr key={s.enrollmentId}>
                <td className="px-4 py-2 font-medium text-slate-900">
                  {s.name}
                </td>
                {assessments.map((a) => {
                  const key = `${s.enrollmentId}__${a.id}`;
                  return (
                    <td key={a.id} className="px-2 py-2">
                      <input
                        name={`sc_${key}`}
                        defaultValue={existing[key] ?? ""}
                        inputMode="decimal"
                        placeholder="0"
                        className="w-20 rounded-lg border border-slate-300 px-2 py-1 text-center text-sm outline-none focus:border-slate-900"
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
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
        className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save results"}
      </button>
    </form>
  );
}
