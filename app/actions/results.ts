"use server";

import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { results, subjectAssignments } from "@/db/schema";
import { verifySession } from "@/lib/dal";
import { isAdmin } from "@/lib/auth/rbac";
import { getAssignmentById, getTeacherProfileId } from "@/lib/queries";
import type { ActionState } from "@/lib/action-types";
export type { ActionState };

export async function enterResults(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await verifySession();
  if (!session) return { error: "Unauthorized." };
  if (!(isAdmin(session.role) || session.role === "TEACHER"))
    return { error: "Unauthorized." };

  const assignmentId = String(formData.get("assignmentId") ?? "");
  const termId = String(formData.get("termId") ?? "");
  if (!assignmentId || !termId) return { error: "Missing assignment or term." };

  const assignment = await getAssignmentById(assignmentId);
  if (!assignment) return { error: "Assignment not found." };

  if (session.role === "TEACHER") {
    const teacherProfileId = await getTeacherProfileId(session.userId);
    if (!teacherProfileId || assignment.teacherId !== teacherProfileId)
      return { error: "You are not assigned to this class." };
  }

  // Keys look like sc_<enrollmentId>_<assessmentTypeId>
  const upserts: {
    enrollmentId: string;
    assessmentTypeId: string;
    score: number;
  }[] = [];
  const deletes: { enrollmentId: string; assessmentTypeId: string }[] = [];

  for (const [key, value] of formData.entries()) {
    if (!key.startsWith("sc_")) continue;
    const rest = key.slice(3);
    const [enrollmentId, assessmentTypeId] = rest.split("__");
    if (!enrollmentId || !assessmentTypeId) continue;
    const trimmed = String(value).trim();
    if (trimmed === "") {
      deletes.push({ enrollmentId, assessmentTypeId });
      continue;
    }
    const num = Number(trimmed);
    if (Number.isNaN(num) || num < 0) continue;
    upserts.push({ enrollmentId, assessmentTypeId, score: num });
  }

  if (upserts.length) {
    await db
      .insert(results)
      .values(
        upserts.map((u) => ({
          enrollmentId: u.enrollmentId,
          subjectAssignmentId: assignmentId,
          assessmentTypeId: u.assessmentTypeId,
          termId,
          score: u.score,
        })),
      )
      .onConflictDoUpdate({
        target: [
          results.enrollmentId,
          results.subjectAssignmentId,
          results.assessmentTypeId,
          results.termId,
        ],
        set: {
          score: sql`excluded.score`,
          updatedAt: new Date(),
        },
      });
  }

  if (deletes.length) {
    for (const d of deletes) {
      await db
        .delete(results)
        .where(
          and(
            eq(results.enrollmentId, d.enrollmentId),
            eq(results.subjectAssignmentId, assignmentId),
            eq(results.assessmentTypeId, d.assessmentTypeId),
            eq(results.termId, termId),
          ),
        );
    }
  }

  revalidatePath("/dashboard/teacher/results");
  return { success: "Results saved." };
}
