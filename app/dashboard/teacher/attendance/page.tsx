import { redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import { isAdmin } from "@/lib/auth/rbac";
import {
  getCurrentSession,
  getTeacherProfileId,
  getTeacherAssignments,
  getRoster,
  getAttendanceMap,
  listClasses,
} from "@/lib/queries";
import AttendanceForm from "./attendance-form";

export const dynamic = "force-dynamic";

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export default async function AttendancePage({
  searchParams,
}: {
  searchParams: Promise<{ classId?: string; date?: string }>;
}) {
  const session = await verifySession();
  if (!session) redirect("/login");
  if (!(isAdmin(session.role) || session.role === "TEACHER"))
    redirect("/dashboard");

  const current = await getCurrentSession();
  if (!current) {
    return <p className="text-sm text-red-600">No active academic session.</p>;
  }

  // Classes the current user may mark: teacher → assigned; admin → all.
  let classOptions: { id: string; name: string }[] = [];
  if (session.role === "TEACHER") {
    const teacherId = await getTeacherProfileId(session.userId);
    if (!teacherId) return <p className="text-sm text-red-600">No teacher profile.</p>;
    const assignments = await getTeacherAssignments(teacherId, current.id);
    const map = new Map(assignments.map((a) => [a.classId, a.className]));
    classOptions = Array.from(map, ([id, name]) => ({ id, name }));
  } else {
    const classes = await listClasses(current.id);
    classOptions = classes.map((c) => ({ id: c.id, name: c.name }));
  }

  const sp = await searchParams;
  const classId = sp.classId ?? classOptions[0]?.id ?? "";
  const date = sp.date ?? today();

  let roster: { studentId: string; name: string }[] = [];
  let statuses: Record<string, string> = {};
  if (classId) {
    const rows = await getRoster(classId);
    roster = rows.map((r) => ({
      studentId: r.studentId,
      name: `${r.lastName}, ${r.firstName}`,
    }));
    const map = await getAttendanceMap(classId, date);
    statuses = Object.fromEntries(map.entries());
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-lg font-semibold text-slate-900">Mark attendance</h1>

      <form method="get" className="mt-4 flex flex-wrap items-end gap-3">
        <div>
          <label className="block text-sm font-medium text-slate-700">Class</label>
          <select
            name="classId"
            defaultValue={classId}
            className="mt-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {classOptions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Date</label>
          <input
            type="date"
            name="date"
            defaultValue={date}
            className="mt-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Load
        </button>
      </form>

      <p className="mt-4 text-sm text-slate-500">
        {classOptions.length === 0
          ? "You have no assigned classes yet."
          : `Class: ${classOptions.find((c) => c.id === classId)?.name ?? ""} · ${date}`}
      </p>

      {classId && roster.length > 0 && (
        <div className="mt-3">
          <AttendanceForm
            classId={classId}
            date={date}
            roster={roster}
            statuses={statuses}
          />
        </div>
      )}
      {classId && roster.length === 0 && (
        <p className="mt-3 text-sm text-slate-500">
          This class has no enrolled students.
        </p>
      )}
    </div>
  );
}
