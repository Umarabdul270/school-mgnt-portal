"use client";

import { useRouter } from "next/navigation";

type ClassOpt = { id: string; name: string };
type AssignmentOpt = {
  assignmentId: string;
  classId: string;
  className: string;
  subjectName: string;
};
type TermOpt = { id: string; name: string };

export default function ResultsPicker({
  classes,
  assignments,
  terms,
  selected,
}: {
  classes: ClassOpt[];
  assignments: AssignmentOpt[];
  terms: TermOpt[];
  selected: { classId?: string; assignmentId?: string; termId?: string };
}) {
  const router = useRouter();
  const go = (params: Record<string, string>) => {
    const sp = new URLSearchParams(params);
    router.push(`/dashboard/teacher/results?${sp.toString()}`);
  };

  const classId = selected.classId;
  const subjectOptions = assignments.filter((a) => a.classId === classId);

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div>
        <label className="block text-sm font-medium text-slate-700">Class</label>
        <select
          value={classId ?? ""}
          onChange={(e) =>
            go({ classId: e.target.value, termId: selected.termId ?? "" })
          }
          className="mt-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">Select class…</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Subject</label>
        <select
          value={selected.assignmentId ?? ""}
          disabled={!classId}
          onChange={(e) =>
            go({
              classId: classId ?? "",
              assignmentId: e.target.value,
              termId: selected.termId ?? "",
            })
          }
          className="mt-1 rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-50"
        >
          <option value="">Select subject…</option>
          {subjectOptions.map((a) => (
            <option key={a.assignmentId} value={a.assignmentId}>
              {a.subjectName}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Term</label>
        <select
          value={selected.termId ?? ""}
          onChange={(e) =>
            go({
              classId: classId ?? "",
              assignmentId: selected.assignmentId ?? "",
              termId: e.target.value,
            })
          }
          className="mt-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">Select term…</option>
          {terms.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
