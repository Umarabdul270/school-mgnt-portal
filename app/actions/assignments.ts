"use server";

import { z } from "zod";
import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { subjectAssignments } from "@/db/schema";
import { verifySession } from "@/lib/dal";
import { isAdmin } from "@/lib/auth/rbac";
import { getCurrentSession } from "@/lib/queries";
import type { ActionState } from "@/lib/action-types";
export type { ActionState };

const assignSchema = z.object({
  teacherId: z.string().min(1),
  subjectId: z.string().min(1),
  classId: z.string().min(1),
});

export async function assignTeacher(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await verifySession();
  if (!session || !isAdmin(session.role)) return { error: "Unauthorized." };

  const parsed = assignSchema.safeParse({
    teacherId: formData.get("teacherId"),
    subjectId: formData.get("subjectId"),
    classId: formData.get("classId"),
  });
  if (!parsed.success) return { error: "Invalid input." };
  const { teacherId, subjectId, classId } = parsed.data;

  const current = await getCurrentSession();
  if (!current) return { error: "No active academic session." };

  const clash = await db
    .select({ id: subjectAssignments.id })
    .from(subjectAssignments)
    .where(eq(subjectAssignments.subjectId, subjectId))
    .limit(1);
  if (clash.length)
    return { error: "That subject is already assigned to this class." };

  await db.insert(subjectAssignments).values({
    id: randomUUID(),
    teacherId,
    subjectId,
    classId,
    sessionId: current.id,
  });

  revalidatePath("/dashboard/admin/assignments");
  revalidatePath("/dashboard/teacher");
  return { success: "Teacher assigned to subject/class." };
}
