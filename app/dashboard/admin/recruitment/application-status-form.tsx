"use client";

import { useActionState } from "react";
import { setTeacherApplicationStatus } from "@/app/actions/recruitment";
import type { ActionState } from "@/lib/action-types";

const TRANSITIONS: { status: string; label: string; cls: string }[] = [
  { status: "UNDER_REVIEW", label: "Start review", cls: "border border-slate-300 text-slate-700 hover:bg-slate-50" },
  { status: "SHORTLISTED", label: "Shortlist", cls: "bg-violet-600 text-white hover:bg-violet-700" },
  { status: "INTERVIEW_SCHEDULED", label: "Schedule interview", cls: "bg-amber-500 text-white hover:bg-amber-600" },
  { status: "SELECTED", label: "Select", cls: "bg-green-700 text-white hover:bg-green-800" },
  { status: "UNSUCCESSFUL", label: "Reject", cls: "bg-red-600 text-white hover:bg-red-700" },
  { status: "WITHDRAWN", label: "Withdrawn", cls: "border border-slate-300 text-slate-500 hover:bg-slate-50" },
];

export default function ApplicationStatusForm({
  applicationId,
  currentStatus,
  notes,
}: {
  applicationId: string;
  currentStatus: string;
  notes: string | null;
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    setTeacherApplicationStatus,
    undefined,
  );

  return (
    <div className="space-y-3">
      {state?.error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </div>
      )}
      {state?.success && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
          {state.success}
        </div>
      )}

      <form action={action} className="space-y-3">
        <input type="hidden" name="applicationId" value={applicationId} />
        <label className="block text-sm font-medium text-slate-700">
          Admin notes
          <textarea
            name="adminNotes"
            rows={2}
            defaultValue={notes ?? ""}
            placeholder="Interview feedback, follow-up notes…"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          {TRANSITIONS.filter((t) => t.status !== currentStatus).map((t) => (
            <button
              key={t.status}
              type="submit"
              name="status"
              value={t.status}
              disabled={pending}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium disabled:opacity-50 ${t.cls}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </form>
    </div>
  );
}
