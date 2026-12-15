"use server";

import { z } from "zod";
import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { users, studentProfiles } from "@/db/schema";
import { verifySession } from "@/lib/dal";
import { isAdmin, isAdmissionOfficer } from "@/lib/auth/rbac";
import { hashPassword } from "@/lib/auth/password";
import type { ActionState } from "@/lib/action-types";
export type { ActionState };

const studentSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.email(),
  admissionNo: z.string().min(1, "Admission number is required"),
  gender: z.string().optional(),
  dateOfBirth: z.string().optional(),
  password: z.string().optional(),
});

export async function createStudent(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await verifySession();
  if (!session || !isAdmissionOfficer(session.role)) return { error: "Unauthorized." };

  const parsed = studentSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    admissionNo: formData.get("admissionNo"),
    gender: formData.get("gender") || undefined,
    dateOfBirth: formData.get("dateOfBirth") || undefined,
    password: formData.get("password") || undefined,
  });
  if (!parsed.success) {
    const first = Object.values(parsed.error.flatten().fieldErrors)[0]?.[0];
    return { error: first ?? "Invalid input." };
  }
  const d = parsed.data;
  const email = d.email.trim().toLowerCase();

  const emailClash = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  if (emailClash.length) return { error: "A user with that email already exists." };

  const admClash = await db
    .select({ id: studentProfiles.id })
    .from(studentProfiles)
    .where(eq(studentProfiles.admissionNo, d.admissionNo))
    .limit(1);
  if (admClash.length)
    return { error: "That admission number is already in use." };

  const password =
    d.password && d.password.length >= 6 ? d.password : "ChangeMe123!";
  const userId = randomUUID();

  await db.insert(users).values({
    id: userId,
    email,
    passwordHash: await hashPassword(password),
    role: "STUDENT",
    firstName: d.firstName.trim(),
    lastName: d.lastName.trim(),
  });

  await db.insert(studentProfiles).values({
    id: randomUUID(),
    userId,
    admissionNo: d.admissionNo.trim(),
    gender: d.gender ?? null,
    dateOfBirth: d.dateOfBirth ? new Date(d.dateOfBirth) : null,
  });

  revalidatePath("/dashboard/admin/students");
  revalidatePath("/dashboard/admin/enrollment");
  return { success: `Student ${d.firstName} ${d.lastName} created.` };
}
