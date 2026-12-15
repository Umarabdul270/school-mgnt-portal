"use server";

import { z } from "zod";
import { and, eq, like } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import {
  applicationDocuments,
  classes,
  enrollments,
  studentApplications,
  studentProfiles,
  users,
} from "@/db/schema";
import { verifySession } from "@/lib/dal";
import { isAdmissionOfficer } from "@/lib/auth/rbac";
import { hashPassword } from "@/lib/auth/password";
import { uploadDocument } from "@/lib/storage";
import type { ActionState } from "@/lib/action-types";
export type { ActionState };

// ---------------------------------------------------------------------------
// Public: submit an application (Module B)
// ---------------------------------------------------------------------------

const applicationSchema = z.object({
  childFirstName: z.string().min(1, "Child's first name is required"),
  childLastName: z.string().min(1, "Child's last name is required"),
  childDob: z.string().min(1, "Date of birth is required"),
  gender: z.string().optional(),
  appliedClassId: z.string().min(1, "Please select a class"),
  previousSchool: z.string().optional(),
  guardianFirstName: z.string().min(1, "Guardian's first name is required"),
  guardianLastName: z.string().min(1, "Guardian's last name is required"),
  guardianRelationship: z.string().min(1, "Relationship is required"),
  guardianPhone: z.string().min(7, "A valid phone number is required"),
  guardianAltPhone: z.string().optional(),
  guardianEmail: z.string().email("Invalid email address").optional().or(z.literal("")),
  guardianAddress: z.string().min(1, "Address is required"),
  emergencyContact: z.string().optional(),
});

async function nextApplicationRef(): Promise<string> {
  const year = new Date().getFullYear();
  const base = `APP/${year}/`;
  for (let i = 0; i < 6; i++) {
    const rows = await db
      .select({ ref: studentApplications.refNo })
      .from(studentApplications)
      .where(like(studentApplications.refNo, `${base}%`));
    const max = rows.reduce((m, r) => {
      const n = Number(r.ref.slice(base.length));
      return Number.isFinite(n) ? Math.max(m, n) : m;
    }, 0);
    const ref = `${base}${String(max + 1).padStart(4, "0")}`;
    const clash = await db
      .select({ id: studentApplications.id })
      .from(studentApplications)
      .where(eq(studentApplications.refNo, ref))
      .limit(1);
    if (clash.length === 0) return ref;
  }
  return `${base}${randomUUID().slice(0, 8).toUpperCase()}`;
}

const DOC_FIELDS: { field: string; docType: string }[] = [
  { field: "docBirth", docType: "BIRTH_CERTIFICATE" },
  { field: "docReport", docType: "PREVIOUS_REPORT" },
  { field: "docPhoto", docType: "PASSPORT_PHOTO" },
];

export async function submitApplication(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  // Public action — no session required. Input is validated and sanitised
  // by zod; file uploads go to private storage.
  const parsed = applicationSchema.safeParse({
    childFirstName: formData.get("childFirstName"),
    childLastName: formData.get("childLastName"),
    childDob: formData.get("childDob"),
    gender: formData.get("gender") || undefined,
    appliedClassId: formData.get("appliedClassId"),
    previousSchool: formData.get("previousSchool") || undefined,
    guardianFirstName: formData.get("guardianFirstName"),
    guardianLastName: formData.get("guardianLastName"),
    guardianRelationship: formData.get("guardianRelationship"),
    guardianPhone: formData.get("guardianPhone"),
    guardianAltPhone: formData.get("guardianAltPhone") || undefined,
    guardianEmail: formData.get("guardianEmail") || "",
    guardianAddress: formData.get("guardianAddress"),
    emergencyContact: formData.get("emergencyContact") || undefined,
  });
  if (!parsed.success) {
    const first = Object.values(parsed.error.flatten().fieldErrors)[0]?.[0];
    return { error: first ?? "Invalid input." };
  }
  const d = parsed.data;

  // The class must exist (and therefore belong to a session).
  const cls = await db
    .select({ id: classes.id })
    .from(classes)
    .where(eq(classes.id, d.appliedClassId))
    .limit(1);
  if (cls.length === 0) return { error: "Selected class is not valid." };

  // Upload documents first (storage), then persist the application.
  const uploads: { docType: string; originalName: string; path: string }[] = [];
  try {
    for (const { field, docType } of DOC_FIELDS) {
      const file = formData.get(field);
      if (file instanceof File && file.size > 0) {
        const path = await uploadDocument("applications", file);
        uploads.push({ docType, originalName: file.name, path });
      }
    }
  } catch (e) {
    return {
      error: `Document upload failed: ${e instanceof Error ? e.message : "unknown error"}`,
    };
  }

  const refNo = await nextApplicationRef();
  const applicationId = randomUUID();

  await db.insert(studentApplications).values({
    id: applicationId,
    refNo,
    childFirstName: d.childFirstName.trim(),
    childLastName: d.childLastName.trim(),
    childDob: d.childDob,
    gender: d.gender ?? null,
    appliedClassId: d.appliedClassId,
    previousSchool: d.previousSchool ?? null,
    guardianFirstName: d.guardianFirstName.trim(),
    guardianLastName: d.guardianLastName.trim(),
    guardianRelationship: d.guardianRelationship,
    guardianPhone: d.guardianPhone.trim(),
    guardianAltPhone: d.guardianAltPhone ?? null,
    guardianEmail: d.guardianEmail || null,
    guardianAddress: d.guardianAddress.trim(),
    emergencyContact: d.emergencyContact ?? null,
    status: "SUBMITTED",
  });

  if (uploads.length) {
    await db.insert(applicationDocuments).values(
      uploads.map((u) => ({
        id: randomUUID(),
        applicationId,
        docType: u.docType,
        originalName: u.originalName,
        filePath: u.path,
      })),
    );
  }

  return {
    success: `Application submitted successfully. Your reference number is ${refNo}. Keep it to track your application.`,
  };
}

// ---------------------------------------------------------------------------
// Officer: review / status changes (Module B admin)
// ---------------------------------------------------------------------------

const STATUSES = [
  "UNDER_REVIEW",
  "ADDITIONAL_INFO_REQUIRED",
  "APPROVED",
  "REJECTED",
] as const;

export async function setApplicationStatus(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await verifySession();
  if (!session || !isAdmissionOfficer(session.role))
    return { error: "Unauthorized." };

  const applicationId = String(formData.get("applicationId") ?? "");
  const status = String(formData.get("status") ?? "");
  const adminNotes = String(formData.get("adminNotes") ?? "").trim();
  if (!applicationId || !(STATUSES as readonly string[]).includes(status)) {
    return { error: "Invalid input." };
  }

  await db
    .update(studentApplications)
    .set({
      status: status as (typeof STATUSES)[number],
      adminNotes: adminNotes || null,
      reviewedById: session.userId,
      updatedAt: new Date(),
    })
    .where(eq(studentApplications.id, applicationId));

  revalidatePath("/dashboard/admin/admissions");
  revalidatePath(`/dashboard/admin/admissions/${applicationId}`);
  return { success: `Application marked ${status.replace(/_/g, " ").toLowerCase()}.` };
}

export async function verifyDocument(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await verifySession();
  if (!session || !isAdmissionOfficer(session.role))
    return { error: "Unauthorized." };

  const docId = String(formData.get("docId") ?? "");
  if (!docId) return { error: "Invalid input." };

  await db
    .update(applicationDocuments)
    .set({ verified: true })
    .where(eq(applicationDocuments.id, docId));

  revalidatePath("/dashboard/admin/admissions");
  return { success: "Document verified." };
}

// ---------------------------------------------------------------------------
// Officer: convert an approved application into a student record
// ---------------------------------------------------------------------------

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

export async function enrollApplication(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await verifySession();
  if (!session || !isAdmissionOfficer(session.role))
    return { error: "Unauthorized." };

  const applicationId = String(formData.get("applicationId") ?? "");
  if (!applicationId) return { error: "Invalid input." };

  const rows = await db
    .select()
    .from(studentApplications)
    .where(eq(studentApplications.id, applicationId))
    .limit(1);
  const app = rows[0];
  if (!app) return { error: "Application not found." };
  if (app.enrolledStudentId)
    return { error: "This application has already been enrolled." };
  if (app.status !== "APPROVED")
    return { error: "Only APPROVED applications can be enrolled." };

  const clsRows = await db
    .select({ id: classes.id, sessionId: classes.sessionId })
    .from(classes)
    .where(eq(classes.id, app.appliedClassId))
    .limit(1);
  const cls = clsRows[0];
  if (!cls) return { error: "Applied class no longer exists." };

  // Unique login email: guardian email when free, otherwise a deterministic
  // address derived from the application reference.
  let email = (app.guardianEmail ?? "").trim().toLowerCase();
  if (email) {
    const clash = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    if (clash.length) email = "";
  }
  if (!email) {
    email = `${app.refNo.replace(/[^A-Za-z0-9]/g, "-").toLowerCase()}@students.school`;
  }

  const admissionNo = await nextAdmissionNo();
  const userId = randomUUID();
  const studentId = randomUUID();

  await db.insert(users).values({
    id: userId,
    email,
    passwordHash: await hashPassword("ChangeMe123!"),
    role: "STUDENT",
    firstName: app.childFirstName,
    lastName: app.childLastName,
    phone: app.guardianPhone,
  });

  // Passport photo (if uploaded) carries over to the student profile.
  const photoDoc = await db
    .select({ filePath: applicationDocuments.filePath })
    .from(applicationDocuments)
    .where(
      and(
        eq(applicationDocuments.applicationId, applicationId),
        eq(applicationDocuments.docType, "PASSPORT_PHOTO"),
      ),
    )
    .limit(1);

  await db.insert(studentProfiles).values({
    id: studentId,
    userId,
    admissionNo,
    dateOfBirth: new Date(app.childDob),
    gender: app.gender,
    address: app.guardianAddress,
    status: "ACTIVE",
    photoPath: photoDoc[0]?.filePath ?? null,
    previousSchool: app.previousSchool,
    admissionDate: new Date().toISOString().slice(0, 10),
    fatherName: app.guardianRelationship === "Father" ? `${app.guardianFirstName} ${app.guardianLastName}` : null,
    motherName: app.guardianRelationship === "Mother" ? `${app.guardianFirstName} ${app.guardianLastName}` : null,
    guardianName: app.guardianRelationship === "Father" || app.guardianRelationship === "Mother"
      ? null
      : `${app.guardianFirstName} ${app.guardianLastName}`,
    guardianPhone: app.guardianPhone,
    altPhone: app.guardianAltPhone,
    guardianEmail: app.guardianEmail,
    guardianAddress: app.guardianAddress,
    emergencyContact: app.emergencyContact,
  });

  // Enroll in the applied class for the class's session (idempotent guard).
  const existingEnrollment = await db
    .select({ id: enrollments.id })
    .from(enrollments)
    .where(
      and(
        eq(enrollments.studentId, studentId),
        eq(enrollments.sessionId, cls.sessionId),
      ),
    )
    .limit(1);
  if (existingEnrollment.length === 0) {
    await db.insert(enrollments).values({
      studentId,
      classId: cls.id,
      sessionId: cls.sessionId,
    });
  }

  await db
    .update(studentApplications)
    .set({
      status: "ENROLLED",
      enrolledStudentId: studentId,
      reviewedById: session.userId,
      updatedAt: new Date(),
    })
    .where(eq(studentApplications.id, applicationId));

  revalidatePath("/dashboard/admin/admissions");
  revalidatePath(`/dashboard/admin/admissions/${applicationId}`);
  revalidatePath("/dashboard/admin/students");
  return {
    success: `Enrolled ${app.childFirstName} ${app.childLastName} — admission number ${admissionNo}. Login email: ${email} (password: ChangeMe123!).`,
  };
}
