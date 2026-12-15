"use client";

import { useActionState } from "react";
import { markAttendance, type ActionState } from "@/app/actions/attendance";

const STATUSES = ["PRESENT", "ABSENT", "LATE", "EXCUSED"] as const;

type RosterEntry = { studentId: string; name: string };

export default function AttendanceForm({
  classId,
  date,
  roster,
  statuses,
}: {
  classId: string;
  date: string;
  roster: RosterEntry[];
  statuses: Record<string, string>;
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    markAttendance,
    undefined,
  );

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="classId" value={classId} />
      <input type="hidden" name="date" value={date} />

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-2">Student</th>
              <th className="px-4 py-2">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {roster.map((s) => (
              <tr key={s.studentId}>
                <td className="px-4 py-2 font-medium text-slate-900">
                  {s.name}
                </td>
                <td className="px-4 py-2">
                  <select
                    name={`s_${s.studentId}`}
                    defaultValue={statuses[s.studentId] ?? "PRESENT"}
                    className="rounded-lg border border-slate-300 px-2 py-1 text-sm outline-none focus:border-slate-900"
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </td>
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
        {pending ? "Saving…" : "Save attendance"}
      </button>
    </form>
  );
}
