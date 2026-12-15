"use client";

import { useActionState } from "react";
import {
  enrollApplication,
  setApplicationStatus,
  verifyDocument,
} from "@/app/actions/admissions";
import type { ActionState } from "@/lib/action-types";

export function StatusActions({
  applicationId,
  currentStatus,
  notes,
}: {
  applicationId: string;
  currentStatus: string;
  notes: string | null;
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    setApplicationStatus,
    undefined,
  );
  const [enrollState, enrollAction, enrollPending] = useActionState<
    ActionState,
    FormData
  >(enrollApplication, undefined);

  const transitions = [
    { status: "UNDER_REVIEW", label: "Start review" },
    { status: "ADDITIONAL_INFO_REQUIRED", label: "Request information" },
    { status: "APPROVED", label: "Approve" },
    { status: "REJECTED", label: "Reject" },
  ].filter((t) => t.status !== currentStatus);

  return (
    <div className="space-y-4">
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
          Note to applicant (shown when tracking)
          <textarea
            name="adminNotes"
            rows={2}
            defaultValue={notes ?? ""}
            placeholder="e. 'Please upload a clearer copy of the birth certificate.'"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          {transitions.map((t) => (
            <button
              key={t.status}
              type="submit"
              name="status"
              value={t.status}
              disabled={pending}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium disabled:opacity-50 ${
                t.status === "APPROVED"
                  ? "bg-green-700 text-white hover:bg-green-800"
                  : t.status === "REJECTED"
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "border border-slate-300 text-slate-700 hover:bg-slate-50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </form>

      {currentStatus === "APPROVED" && (
        <form action={enrollAction}>
          <input type="hidden" name="applicationId" value={applicationId} />
          <button
            type="submit"
            disabled={enrollPending}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {enrollPending ? "Enrolling…" : "Enroll student (create record)"}
          </button>
        </form>
      )}
      {enrollState?.error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {enrollState.error}
        </div>
      )}
      {enrollState?.success && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
          {enrollState.success}
        </div>
      )}
    </div>
  );
}

export function VerifyDocButton({ docId }: { docId: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    verifyDocument,
    undefined,
  );
  if (state?.success) {
    return (
      <span className="text-xs font-medium text-green-700">✓ Verified</span>
    );
  }
  return (
    <form action={action}>
      <input type="hidden" name="docId" value={docId} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg border border-slate-300 px-2 py-1 text-xs text-slate-700 hover:bg-slate-50 disabled:opacity-50"
      >
        {pending ? "Verifying…" : "Mark verified"}
      </button>
      {state?.error && (
        <span className="ml-2 text-xs text-red-600">{state.error}</span>
      )}
    </form>
  );
}
