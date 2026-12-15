"use server";

import { z } from "zod";
import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { classes } from "@/db/schema";
import { verifySession } from "@/lib/dal";
import { isAdmin, isAdmissionOfficer } from "@/lib/auth/rbac";
import { getCurrentSession } from "@/lib/queries";
import type { ActionState } from "@/lib/action-types";
export type { ActionState };

const classSchema = z.object({
  name: z.string().min(1, "Class name is required"),
  levelId: z.string().min(1, "Select a level"),
});

export async function createClass(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await verifySession();
  if (!session || !isAdmissionOfficer(session.role)) return { error: "Unauthorized." };

  const parsed = classSchema.safeParse({
    name: formData.get("name"),
    levelId: formData.get("levelId"),
  });
  if (!parsed.success) {
    const first = Object.values(parsed.error.flatten().fieldErrors)[0]?.[0];
    return { error: first ?? "Invalid input." };
  }
  const { name, levelId } = parsed.data;

  const current = await getCurrentSession();
  if (!current) return { error: "No active academic session." };

  const clash = await db
    .select({ id: classes.id })
    .from(classes)
    .where(eq(classes.levelId, levelId))
    .limit(1);
  if (clash.length)
    return { error: "A class for that level already exists this session." };

  await db.insert(classes).values({
    id: randomUUID(),
    name: name.trim(),
    levelId,
    sessionId: current.id,
  });

  revalidatePath("/dashboard/admin/classes");
  revalidatePath("/dashboard/admin/enrollment");
  revalidatePath("/dashboard/admin/assignments");
  revalidatePath("/dashboard/teacher");
  return { success: `Class "${name}" created.` };
}
