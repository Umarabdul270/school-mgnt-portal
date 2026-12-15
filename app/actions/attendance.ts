"use server";

import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import {
  attendanceRecords,
  subjectAssignments,
  type AttendanceStatus,
} from "@/db/schema";
import { verifySession } from "@/lib/dal";
import { isAdmin } from "@/lib/auth/rbac";
import {
  getCurrentSession,
  getRoster,
  getTeacherProfileId,
} from "@/lib/queries";
import type { ActionState } from "@/lib/action-types";
export type { ActionState };

const VALID = new Set(["PRESENT", "ABSENT", "LATE", "EXCUSED"]);

export async function markAttendance(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await verifySession();
  if (!session) return { error: "Unauthorized." };
  // Teachers and admins may mark attendance.
  if (!(isAdmin(session.role) || session.role === "TEACHER"))
    return { error: "Unauthorized." };

  const classId = String(formData.get("classId") ?? "");
  const date = String(formData.get("date") ?? "");
  if (!classId || !date) return { error: "Missing class or date." };

  const current = await getCurrentSession();
  if (!current) return { error: "No active academic session." };

  let teacherProfileId: string | null = null;
  if (session.role === "TEACHER") {
    teacherProfileId = await getTeacherProfileId(session.userId);
    if (!teacherProfileId) return { error: "No teacher profile." };
    const assigned = await db
      .select({ id: subjectAssignments.id })
      .from(subjectAssignments)
      .where(
        and(
          eq(subjectAssignments.teacherId, teacherProfileId),
          eq(subjectAssignments.classId, classId),
          eq(subjectAssignments.sessionId, current.id),
        ),
      )
      .limit(1);
    if (!assigned.length)
      return { error: "You are not assigned to this class." };
  }

  const roster = await getRoster(classId);
  if (!roster.length) return { error: "This class has no enrolled students." };

  const values = roster.map((s) => {
    const raw = String(formData.get(`s_${s.studentId}`) ?? "PRESENT");
    const status = (VALID.has(raw) ? raw : "PRESENT") as AttendanceStatus;
    return {
      classId,
      studentId: s.studentId,
      date,
      status,
      markedById: teacherProfileId,
    };
  });

  await db
    .insert(attendanceRecords)
    .values(values)
    .onConflictDoUpdate({
      target: [
        attendanceRecords.classId,
        attendanceRecords.studentId,
        attendanceRecords.date,
      ],
      set: {
        status: sql`excluded.status`,
        markedById: sql`excluded.marked_by_id`,
      },
    });

  revalidatePath("/dashboard/teacher/attendance");
  return { success: `Attendance saved for ${date}.` };
}
