"use server";

import { z } from "zod";
import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { users, teacherProfiles } from "@/db/schema";
import { verifySession } from "@/lib/dal";
import { isAdmin, isRecruitmentOfficer } from "@/lib/auth/rbac";
import { hashPassword } from "@/lib/auth/password";
import type { ActionState } from "@/lib/action-types";
export type { ActionState };

const teacherSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.email(),
  employeeNo: z.string().optional(),
  qualification: z.string().optional(),
  password: z.string().optional(),
});

export async function createTeacher(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await verifySession();
  if (!session || !isRecruitmentOfficer(session.role)) return { error: "Unauthorized." };

  const parsed = teacherSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    employeeNo: formData.get("employeeNo") || undefined,
    qualification: formData.get("qualification") || undefined,
    password: formData.get("password") || undefined,
  });
  if (!parsed.success) {
    const first = Object.values(parsed.error.flatten().fieldErrors)[0]?.[0];
    return { error: first ?? "Invalid input." };
  }
  const d = parsed.data;
  const email = d.email.trim().toLowerCase();

  const clash = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  if (clash.length) return { error: "A user with that email already exists." };

  const password =
    d.password && d.password.length >= 6 ? d.password : "ChangeMe123!";
  const userId = randomUUID();

  await db.insert(users).values({
    id: userId,
    email,
    passwordHash: await hashPassword(password),
    role: "TEACHER",
    firstName: d.firstName.trim(),
    lastName: d.lastName.trim(),
  });

  await db.insert(teacherProfiles).values({
    id: randomUUID(),
    userId,
    employeeNo: d.employeeNo?.trim() || null,
    qualification: d.qualification?.trim() || null,
  });

  revalidatePath("/dashboard/admin/teachers");
  revalidatePath("/dashboard/admin/assignments");
  return { success: `Teacher ${d.firstName} ${d.lastName} created.` };
}
