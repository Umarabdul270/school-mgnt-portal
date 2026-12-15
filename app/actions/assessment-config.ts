"use server";

import { z } from "zod";
import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { assessmentTypes, gradingScales } from "@/db/schema";
import { verifySession } from "@/lib/dal";
import { isAdmin } from "@/lib/auth/rbac";
import type { ActionState } from "@/lib/action-types";
export type { ActionState };

const assessmentTypeSchema = z.object({
  name: z.string().min(1, "Name is required"),
  maxScore: z.coerce.number().positive("Max score must be greater than 0"),
});

export async function createAssessmentType(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await verifySession();
  if (!session || !isAdmin(session.role)) return { error: "Unauthorized." };

  const parsed = assessmentTypeSchema.safeParse({
    name: formData.get("name"),
    maxScore: formData.get("maxScore"),
  });
  if (!parsed.success) {
    const first = Object.values(parsed.error.flatten().fieldErrors)[0]?.[0];
    return { error: first ?? "Invalid input." };
  }
  const { name, maxScore } = parsed.data;

  const clash = await db
    .select({ id: assessmentTypes.id })
    .from(assessmentTypes)
    .where(eq(assessmentTypes.name, name.trim()))
    .limit(1);
  if (clash.length) return { error: "That assessment type already exists." };

  await db.insert(assessmentTypes).values({
    id: randomUUID(),
    name: name.trim(),
    maxScore,
  });

  revalidatePath("/dashboard/admin/assessment-types");
  return { success: `Assessment type "${name}" created.` };
}

const gradingScaleSchema = z.object({
  grade: z.string().min(1, "Grade is required"),
  minScore: z.coerce.number().min(0).max(100),
  maxScore: z.coerce.number().min(0).max(100),
  remark: z.string().optional(),
  points: z.coerce.number().int().min(0).default(0),
});

export async function createGradingScale(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await verifySession();
  if (!session || !isAdmin(session.role)) return { error: "Unauthorized." };

  const parsed = gradingScaleSchema.safeParse({
    grade: formData.get("grade"),
    minScore: formData.get("minScore"),
    maxScore: formData.get("maxScore"),
    remark: formData.get("remark") || undefined,
    points: formData.get("points") || 0,
  });
  if (!parsed.success) {
    const first = Object.values(parsed.error.flatten().fieldErrors)[0]?.[0];
    return { error: first ?? "Invalid input." };
  }
  const d = parsed.data;
  if (d.maxScore < d.minScore)
    return { error: "Max score must be >= min score." };

  await db.insert(gradingScales).values({
    id: randomUUID(),
    name: d.grade.trim(),
    grade: d.grade.trim(),
    minScore: d.minScore,
    maxScore: d.maxScore,
    remark: d.remark?.trim() || null,
    points: d.points,
  });

  revalidatePath("/dashboard/admin/assessment-types");
  return { success: `Grade band "${d.grade}" created.` };
}
