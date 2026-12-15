"use client";

import { useActionState, useState } from "react";
import { saveVacancy, setVacancyStatus } from "@/app/actions/recruitment";
import type { ActionState } from "@/lib/action-types";

type Vacancy = {
  id: string;
  title: string;
  description: string;
  subjects: string | null;
  qualifications: string | null;
  deadline: string | null;
  status: "OPEN" | "CLOSED";
};

const inputCls =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none";

export default function VacancySection({ vacancies }: { vacancies: Vacancy[] }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    saveVacancy,
    undefined,
  );
  const [editing, setEditing] = useState<Vacancy | null>(null);

  const [toggleState, toggleAction, togglePending] = useActionState<
    ActionState,
    FormData
  >(setVacancyStatus, undefined);

  return (
    <section className="rounded-2xl border border-slate-200 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900">Vacancies</h2>
        <button
          type="button"
          onClick={() => setEditing(editing ? null : ({} as Vacancy))}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
        >
          {editing ? "Cancel" : "+ New vacancy"}
        </button>
      </div>

      {(state?.error || toggleState?.error) && (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state?.error ?? toggleState?.error}
        </div>
      )}
      {(state?.success || toggleState?.success) && (
        <div className="mt-3 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
          {state?.success ?? toggleState?.success}
        </div>
      )}

      {editing !== null && (
        <form action={formAction} className="mt-4 space-y-3 rounded-xl bg-slate-50 p-4">
          {editing.id && <input type="hidden" name="id" value={editing.id} />}
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Job title<span className="text-red-500"> *</span>
              <input
                name="title"
                required
                defaultValue={editing.title ?? ""}
                placeholder="e.g. Nursery Teacher"
                className={inputCls}
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Subjects
              <input
                name="subjects"
                defaultValue={editing.subjects ?? ""}
                placeholder="e.g. Mathematics, English"
                className={inputCls}
              />
            </label>
          </div>
          <label className="block text-sm font-medium text-slate-700">
            Job description<span className="text-red-500"> *</span>
            <textarea
              name="description"
              required
              rows={4}
              defaultValue={editing.description ?? ""}
              placeholder="Responsibilities, working conditions…"
              className={inputCls}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Minimum qualifications
            <textarea
              name="qualifications"
              rows={2}
              defaultValue={editing.qualifications ?? ""}
              placeholder="e.g. NCE / B.Ed in relevant subject, TRCN certified"
              className={inputCls}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Application deadline
            <input
              type="date"
              name="deadline"
              defaultValue={editing.deadline ?? ""}
              className={inputCls}
            />
          </label>
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {pending ? "Saving…" : editing.id ? "Update vacancy" : "Publish vacancy"}
          </button>
        </form>
      )}

      <ul className="mt-4 space-y-2">
        {vacancies.map((v) => (
          <li
            key={v.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 px-4 py-3"
          >
            <div>
              <div className="text-sm font-medium text-slate-900">{v.title}</div>
              <div className="text-xs text-slate-500">
                {v.status === "OPEN" ? "Open" : "Closed"}
                {v.deadline && ` · deadline ${new Date(v.deadline).toLocaleDateString()}`}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(v)}
                className="rounded-lg border border-slate-300 px-3 py-1 text-xs text-slate-700 hover:bg-slate-50"
              >
                Edit
              </button>
              <form action={toggleAction}>
                <input type="hidden" name="id" value={v.id} />
                <input
                  type="hidden"
                  name="status"
                  value={v.status === "OPEN" ? "CLOSED" : "OPEN"}
                />
                <button
                  type="submit"
                  disabled={togglePending}
                  className={`rounded-lg px-3 py-1 text-xs font-medium disabled:opacity-50 ${
                    v.status === "OPEN"
                      ? "border border-red-200 text-red-600 hover:bg-red-50"
                      : "border border-green-200 text-green-700 hover:bg-green-50"
                  }`}
                >
                  {v.status === "OPEN" ? "Close" : "Reopen"}
                </button>
              </form>
            </div>
          </li>
        ))}
        {vacancies.length === 0 && (
          <li className="text-sm text-slate-400">No vacancies yet.</li>
        )}
      </ul>
    </section>
  );
}
