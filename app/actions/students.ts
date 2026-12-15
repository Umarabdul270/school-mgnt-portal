"use server";

import { z } from "zod";
import { eq, like } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { classes, enrollments, users, studentProfiles } from "@/db/schema";
import { verifySession } from "@/lib/dal";
import { isAdmissionOfficer } from "@/lib/auth/rbac";
import { hashPassword } from "@/lib/auth/password";
import { uploadDocument } from "@/lib/storage";
import type { ActionState } from "@/lib/action-types";
export type { ActionState };

const studentSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  admissionNo: z.string().optional(),
  gender: z.string().optional(),
  dateOfBirth: z.string().optional(),
  address: z.string().optional(),
  password: z.string().optional(),
  // Module C — full manual registration
  previousSchool: z.string().optional(),
  admissionDate: z.string().optional(),
  fatherName: z.string().optional(),
  motherName: z.string().optional(),
  guardianName: z.string().optional(),
  guardianPhone: z.string().optional(),
  altPhone: z.string().optional(),
  guardianEmail: z.string().email("Invalid email address").optional().or(z.literal("")),
  guardianAddress: z.string().optional(),
  emergencyContact: z.string().optional(),
  medicalNotes: z.string().optional(),
  classId: z.string().optional(),
});

async function nextAdmissionNo(): Promise<string> {
  const year = new Date().getFullYear();
  const base = `ADM/${year}/`;
  for (let i = 0; i < 6; i++) {
    const rows = await db
      .select({ no: studentProfiles.admissionNo })
      .from(studentProfiles)
      .where(like(studentProfiles.admissionNo, `${base}%`));
    const max = rows.reduce((m, r) => {
      const n = Number(r.no.slice(base.length));
      return Number.isFinite(n) ? Math.max(m, n) : m;
    }, 0);
    const no = `${base}${String(max + 1).padStart(4, "0")}`;
    const clash = await db
      .select({ id: studentProfiles.id })
      .from(studentProfiles)
      .where(eq(studentProfiles.admissionNo, no))
      .limit(1);
    if (clash.length === 0) return no;
  }
  return `${base}${randomUUID().slice(0, 6).toUpperCase()}`;
}

export async function createStudent(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await verifySession();
  if (!session || !isAdmissionOfficer(session.role))
    return { error: "Unauthorized." };

  const parsed = studentSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    admissionNo: formData.get("admissionNo") || undefined,
    gender: formData.get("gender") || undefined,
    dateOfBirth: formData.get("dateOfBirth") || undefined,
    address: formData.get("address") || undefined,
    password: formData.get("password") || undefined,
    previousSchool: formData.get("previousSchool") || undefined,
    admissionDate: formData.get("admissionDate") || undefined,
    fatherName: formData.get("fatherName") || undefined,
    motherName: formData.get("motherName") || undefined,
    guardianName: formData.get("guardianName") || undefined,
    guardianPhone: formData.get("guardianPhone") || undefined,
    altPhone: formData.get("altPhone") || undefined,
    guardianEmail: formData.get("guardianEmail") || "",
    guardianAddress: formData.get("guardianAddress") || undefined,
    emergencyContact: formData.get("emergencyContact") || undefined,
    medicalNotes: formData.get("medicalNotes") || undefined,
    classId: formData.get("classId") || undefined,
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

  // Admission number: provided or auto-generated (ADM/YYYY/0001).
  let admissionNo = (d.admissionNo ?? "").trim();
  if (!admissionNo) {
    admissionNo = await nextAdmissionNo();
  } else {
    const admClash = await db
      .select({ id: studentProfiles.id })
      .from(studentProfiles)
      .where(eq(studentProfiles.admissionNo, admissionNo))
      .limit(1);
    if (admClash.length)
      return { error: "That admission number is already in use." };
  }

  // Optional passport photograph.
  let photoPath: string | null = null;
  const photo = formData.get("photo");
  if (photo instanceof File && photo.size > 0) {
    try {
      photoPath = await uploadDocument("students", photo);
    } catch (e) {
      return {
        error: `Photo upload failed: ${e instanceof Error ? e.message : "unknown error"}`,
      };
    }
  }

  // Optional class assignment (enrolls into the class's session).
  let enrollmentClass: { name: string } | null = null;
  let enrollmentSessionId: string | null = null;
  if (d.classId) {
    const cls = await db
      .select({ id: classes.id, name: classes.name, sessionId: classes.sessionId })
      .from(classes)
      .where(eq(classes.id, d.classId))
      .limit(1);
    if (cls.length === 0) return { error: "Selected class is not valid." };
    enrollmentClass = { name: cls[0].name };
    enrollmentSessionId = cls[0].sessionId;
  }

  const password =
    d.password && d.password.length >= 6 ? d.password : "ChangeMe123!";
  const userId = randomUUID();
  const studentId = randomUUID();

  await db.insert(users).values({
    id: userId,
    email,
    passwordHash: await hashPassword(password),
    role: "STUDENT",
    firstName: d.firstName.trim(),
    lastName: d.lastName.trim(),
    phone: d.guardianPhone ?? null,
  });

  await db.insert(studentProfiles).values({
    id: studentId,
    userId,
    admissionNo,
    gender: d.gender ?? null,
    dateOfBirth: d.dateOfBirth ? new Date(d.dateOfBirth) : null,
    address: d.address ?? null,
    status: "ACTIVE",
    photoPath,
    previousSchool: d.previousSchool ?? null,
    admissionDate: d.admissionDate || new Date().toISOString().slice(0, 10),
    fatherName: d.fatherName ?? null,
    motherName: d.motherName ?? null,
    guardianName: d.guardianName ?? null,
    guardianPhone: d.guardianPhone ?? null,
    altPhone: d.altPhone ?? null,
    guardianEmail: d.guardianEmail || null,
    guardianAddress: d.guardianAddress ?? null,
    emergencyContact: d.emergencyContact ?? null,
    medicalNotes: d.medicalNotes ?? null,
  });

  if (d.classId && enrollmentSessionId) {
    await db.insert(enrollments).values({
      studentId,
      classId: d.classId,
      sessionId: enrollmentSessionId,
    });
  }

  revalidatePath("/dashboard/admin/students");
  revalidatePath("/dashboard/admin/enrollment");
  return {
    success: `Student ${d.firstName} ${d.lastName} created (${admissionNo})${
      enrollmentClass ? ` and enrolled in ${enrollmentClass.name}` : ""
    }.`,
  };
}

// ---------------------------------------------------------------------------
// Student status management (Module C — student management dashboard)
// ---------------------------------------------------------------------------

const STATUSES = ["ACTIVE", "GRADUATED", "WITHDRAWN", "SUSPENDED"] as const;

export async function setStudentStatus(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await verifySession();
  if (!session || !isAdmissionOfficer(session.role))
    return { error: "Unauthorized." };

  const studentId = String(formData.get("studentId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!studentId || !(STATUSES as readonly string[]).includes(status)) {
    return { error: "Invalid input." };
  }

  await db
    .update(studentProfiles)
    .set({
      status: status as (typeof STATUSES)[number],
      updatedAt: new Date(),
    })
    .where(eq(studentProfiles.id, studentId));

  revalidatePath("/dashboard/admin/students");
  revalidatePath(`/dashboard/admin/students/${studentId}`);
  return { success: `Student marked ${status.toLowerCase()}.` };
}
