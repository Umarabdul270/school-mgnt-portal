"use server";

import { z } from "zod";
import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { enrollments } from "@/db/schema";
import { verifySession } from "@/lib/dal";
import { isAdmin, isAdmissionOfficer } from "@/lib/auth/rbac";
import { getCurrentSession } from "@/lib/queries";
import type { ActionState } from "@/lib/action-types";
export type { ActionState };

const enrollSchema = z.object({
  studentId: z.string().min(1),
  classId: z.string().min(1),
});

export async function enrollStudent(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await verifySession();
  if (!session || !isAdmissionOfficer(session.role)) return { error: "Unauthorized." };

  const parsed = enrollSchema.safeParse({
    studentId: formData.get("studentId"),
    classId: formData.get("classId"),
  });
  if (!parsed.success) return { error: "Invalid input." };
  const { studentId, classId } = parsed.data;

  const current = await getCurrentSession();
  if (!current) return { error: "No active academic session." };

  const existing = await db
    .select({ id: enrollments.id })
    .from(enrollments)
    .where(eq(enrollments.studentId, studentId))
    .limit(1);
  if (existing.length)
    return { error: "That student is already enrolled this session." };

  await db.insert(enrollments).values({
    id: randomUUID(),
    studentId,
    classId,
    sessionId: current.id,
  });

  revalidatePath("/dashboard/admin/enrollment");
  revalidatePath("/dashboard/teacher");
  return { success: "Student enrolled." };
}

export async function unenrollStudent(formData: FormData): Promise<void> {
  const session = await verifySession();
  if (!session || !isAdmissionOfficer(session.role)) return;

  const enrollmentId = String(formData.get("enrollmentId") ?? "");
  if (!enrollmentId) return;

  await db.delete(enrollments).where(eq(enrollments.id, enrollmentId));

  revalidatePath("/dashboard/admin/enrollment");
  revalidatePath("/dashboard/teacher");
}
