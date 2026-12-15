"use server";

import { z } from "zod";
import { eq, like } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { teacherApplications, vacancies } from "@/db/schema";
import { verifySession } from "@/lib/dal";
import { isRecruitmentOfficer } from "@/lib/auth/rbac";
import { uploadDocument } from "@/lib/storage";
import type { ActionState } from "@/lib/action-types";
export type { ActionState };

// ---------------------------------------------------------------------------
// Public: submit a teaching application (Module D)
// ---------------------------------------------------------------------------

const applicationSchema = z.object({
  vacancyId: z.string().min(1, "Please select a position"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  dateOfBirth: z.string().optional(),
  gender: z.string().optional(),
  phone: z.string().min(7, "A valid phone number is required"),
  email: z.string().email("Invalid email address"),
  address: z.string().optional(),
  subjectSpecialisation: z.string().optional(),
  qualifications: z.string().min(1, "Educational qualifications are required"),
  certifications: z.string().optional(),
  experienceYears: z.string().optional(),
  previousInstitution: z.string().optional(),
  referees: z.string().optional(),
});

async function nextApplicationRef(): Promise<string> {
  const year = new Date().getFullYear();
  const base = `TAPP/${year}/`;
  for (let i = 0; i < 6; i++) {
    const rows = await db
      .select({ ref: teacherApplications.refNo })
      .from(teacherApplications)
      .where(like(teacherApplications.refNo, `${base}%`));
    const max = rows.reduce((m, r) => {
      const n = Number(r.ref.slice(base.length));
      return Number.isFinite(n) ? Math.max(m, n) : m;
    }, 0);
    const ref = `${base}${String(max + 1).padStart(4, "0")}`;
    const clash = await db
      .select({ id: teacherApplications.id })
      .from(teacherApplications)
      .where(eq(teacherApplications.refNo, ref))
      .limit(1);
    if (clash.length === 0) return ref;
  }
  return `${base}${randomUUID().slice(0, 8).toUpperCase()}`;
}

export async function submitTeacherApplication(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = applicationSchema.safeParse({
    vacancyId: formData.get("vacancyId"),
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    dateOfBirth: formData.get("dateOfBirth") || undefined,
    gender: formData.get("gender") || undefined,
    phone: formData.get("phone"),
    email: formData.get("email"),
    address: formData.get("address") || undefined,
    subjectSpecialisation: formData.get("subjectSpecialisation") || undefined,
    qualifications: formData.get("qualifications"),
    certifications: formData.get("certifications") || undefined,
    experienceYears: formData.get("experienceYears") || undefined,
    previousInstitution: formData.get("previousInstitution") || undefined,
    referees: formData.get("referees") || undefined,
  });
  if (!parsed.success) {
    const first = Object.values(parsed.error.flatten().fieldErrors)[0]?.[0];
    return { error: first ?? "Invalid input." };
  }
  const d = parsed.data;

  const vac = await db
    .select({ id: vacancies.id, status: vacancies.status })
    .from(vacancies)
    .where(eq(vacancies.id, d.vacancyId))
    .limit(1);
  if (vac.length === 0 || vac[0].status !== "OPEN") {
    return { error: "This position is no longer accepting applications." };
  }

  // CV is required; certificates and photo optional.
  const cv = formData.get("cv");
  if (!(cv instanceof File) || cv.size === 0) {
    return { error: "Please upload your CV." };
  }

  const uploads: { key: "cv" | "cert" | "photo"; path: string; name: string }[] =
    [];
  try {
    uploads.push({ key: "cv", path: await uploadDocument("recruitment", cv), name: cv.name });
    const certs = formData.getAll("certificates").filter((f): f is File => f instanceof File && f.size > 0);
    for (const c of certs) {
      uploads.push({ key: "cert", path: await uploadDocument("recruitment", c), name: c.name });
    }
    const photo = formData.get("photo");
    if (photo instanceof File && photo.size > 0) {
      uploads.push({ key: "photo", path: await uploadDocument("recruitment", photo), name: photo.name });
    }
  } catch (e) {
    return {
      error: `Document upload failed: ${e instanceof Error ? e.message : "unknown error"}`,
    };
  }

  const refNo = await nextApplicationRef();
  await db.insert(teacherApplications).values({
    id: randomUUID(),
    refNo,
    vacancyId: d.vacancyId,
    firstName: d.firstName.trim(),
    lastName: d.lastName.trim(),
    dateOfBirth: d.dateOfBirth || null,
    gender: d.gender ?? null,
    phone: d.phone.trim(),
    email: d.email.trim().toLowerCase(),
    address: d.address ?? null,
    subjectSpecialisation: d.subjectSpecialisation ?? null,
    qualifications: d.qualifications.trim(),
    certifications: d.certifications ?? null,
    experienceYears: d.experienceYears ? Number(d.experienceYears) : null,
    previousInstitution: d.previousInstitution ?? null,
    cvPath: uploads.find((u) => u.key === "cv")?.path ?? null,
    certificatePaths: uploads.filter((u) => u.key === "cert").map((u) => u.path),
    photoPath: uploads.find((u) => u.key === "photo")?.path ?? null,
    referees: d.referees ?? null,
    status: "SUBMITTED",
  });

  return {
    success: `Application submitted. Your reference number is ${refNo}. Keep it to track your progress.`,
  };
}

// ---------------------------------------------------------------------------
// Officer: vacancy management
// ---------------------------------------------------------------------------

const vacancySchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  subjects: z.string().optional(),
  qualifications: z.string().optional(),
  deadline: z.string().optional(),
});

export async function saveVacancy(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await verifySession();
  if (!session || !isRecruitmentOfficer(session.role))
    return { error: "Unauthorized." };

  const id = String(formData.get("id") ?? "");
  const parsed = vacancySchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    subjects: formData.get("subjects") || undefined,
    qualifications: formData.get("qualifications") || undefined,
    deadline: formData.get("deadline") || undefined,
  });
  if (!parsed.success) {
    const first = Object.values(parsed.error.flatten().fieldErrors)[0]?.[0];
    return { error: first ?? "Invalid input." };
  }
  const d = parsed.data;

  if (id) {
    await db
      .update(vacancies)
      .set({
        title: d.title.trim(),
        description: d.description.trim(),
        subjects: d.subjects ?? null,
        qualifications: d.qualifications ?? null,
        deadline: d.deadline || null,
        updatedAt: new Date(),
      })
      .where(eq(vacancies.id, id));
    revalidatePath("/dashboard/admin/recruitment");
    return { success: "Vacancy updated." };
  }

  await db.insert(vacancies).values({
    title: d.title.trim(),
    description: d.description.trim(),
    subjects: d.subjects ?? null,
    qualifications: d.qualifications ?? null,
    deadline: d.deadline || null,
    status: "OPEN",
  });
  revalidatePath("/dashboard/admin/recruitment");
  revalidatePath("/careers");
  return { success: "Vacancy published." };
}

export async function setVacancyStatus(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await verifySession();
  if (!session || !isRecruitmentOfficer(session.role))
    return { error: "Unauthorized." };

  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || (status !== "OPEN" && status !== "CLOSED")) {
    return { error: "Invalid input." };
  }

  await db
    .update(vacancies)
    .set({ status, updatedAt: new Date() })
    .where(eq(vacancies.id, id));

  revalidatePath("/dashboard/admin/recruitment");
  revalidatePath("/careers");
  return { success: `Vacancy ${status === "OPEN" ? "reopened" : "closed"}.` };
}

// ---------------------------------------------------------------------------
// Officer: application statuses
// ---------------------------------------------------------------------------

const STATUSES = [
  "UNDER_REVIEW",
  "SHORTLISTED",
  "INTERVIEW_SCHEDULED",
  "SELECTED",
  "UNSUCCESSFUL",
  "WITHDRAWN",
] as const;

export async function setTeacherApplicationStatus(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await verifySession();
  if (!session || !isRecruitmentOfficer(session.role))
    return { error: "Unauthorized." };

  const id = String(formData.get("applicationId") ?? "");
  const status = String(formData.get("status") ?? "");
  const adminNotes = String(formData.get("adminNotes") ?? "").trim();
  if (!id || !(STATUSES as readonly string[]).includes(status)) {
    return { error: "Invalid input." };
  }

  await db
    .update(teacherApplications)
    .set({
      status: status as (typeof STATUSES)[number],
      adminNotes: adminNotes || null,
      reviewedById: session.userId,
      updatedAt: new Date(),
    })
    .where(eq(teacherApplications.id, id));

  revalidatePath("/dashboard/admin/recruitment");
  revalidatePath(`/dashboard/admin/recruitment/${id}`);
  return {
    success: `Application marked ${status.replace(/_/g, " ").toLowerCase()}.`,
  };
}
