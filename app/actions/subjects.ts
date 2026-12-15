"use server";

import { z } from "zod";
import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { subjects } from "@/db/schema";
import { verifySession } from "@/lib/dal";
import { isAdmin } from "@/lib/auth/rbac";
import type { ActionState } from "@/lib/action-types";
export type { ActionState };

const subjectSchema = z.object({
  name: z.string().min(1, "Subject name is required"),
  code: z.string().optional(),
});

export async function createSubject(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await verifySession();
  if (!session || !isAdmin(session.role)) return { error: "Unauthorized." };

  const parsed = subjectSchema.safeParse({
    name: formData.get("name"),
    code: formData.get("code") || undefined,
  });
  if (!parsed.success) {
    const first = Object.values(parsed.error.flatten().fieldErrors)[0]?.[0];
    return { error: first ?? "Invalid input." };
  }
  const { name, code } = parsed.data;

  const clash = await db
    .select({ id: subjects.id })
    .from(subjects)
    .where(eq(subjects.name, name.trim()))
    .limit(1);
  if (clash.length) return { error: "That subject already exists." };

  await db.insert(subjects).values({
    id: randomUUID(),
    name: name.trim(),
    code: code?.trim() || null,
  });

  revalidatePath("/dashboard/admin/subjects");
  revalidatePath("/dashboard/admin/assignments");
  return { success: `Subject "${name}" created.` };
}
