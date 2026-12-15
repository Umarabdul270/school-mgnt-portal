"use client";

import { useActionState } from "react";
import { setStudentStatus, type ActionState } from "@/app/actions/students";

const STATUSES = ["ACTIVE", "GRADUATED", "WITHDRAWN", "SUSPENDED"];

export default function StatusForm({
  studentId,
  current,
}: {
  studentId: string;
  current: string;
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    setStudentStatus,
    undefined,
  );

  return (
    <div>
      <form action={action} className="flex gap-2">
        <input type="hidden" name="studentId" value={studentId} />
        <select
          name="status"
          defaultValue={current}
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {pending ? "…" : "Set"}
        </button>
      </form>
      {state?.error && (
        <p className="mt-2 text-sm text-red-600">{state.error}</p>
      )}
      {state?.success && (
        <p className="mt-2 text-sm text-green-700">{state.success}</p>
      )}
    </div>
  );
}
