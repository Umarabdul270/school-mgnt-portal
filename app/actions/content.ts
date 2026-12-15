"use server";

import { z } from "zod";
import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { contactMessages, newsPosts } from "@/db/schema";
import { verifySession } from "@/lib/dal";
import { isContentAdmin } from "@/lib/auth/rbac";
import type { ActionState } from "@/lib/action-types";
export type { ActionState };

// ---------------------------------------------------------------------------
// Public: contact / enquiry form (Module A)
// ---------------------------------------------------------------------------

const contactSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  message: z.string().min(1, "Message is required"),
});

export async function submitContactMessage(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone") || undefined,
    message: formData.get("message"),
  });
  if (!parsed.success) {
    const first = Object.values(parsed.error.flatten().fieldErrors)[0]?.[0];
    return { error: first ?? "Invalid input." };
  }

  await db.insert(contactMessages).values({
    name: parsed.data.name.trim(),
    email: parsed.data.email.trim().toLowerCase(),
    phone: parsed.data.phone ?? null,
    message: parsed.data.message.trim(),
  });

  return { success: "Thank you — your message has been sent. We will get back to you shortly." };
}

// ---------------------------------------------------------------------------
// Content admin: news & announcements (Module A)
// ---------------------------------------------------------------------------

const newsSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().optional(),
  excerpt: z.string().optional(),
  body: z.string().min(1, "Body is required"),
});

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export async function saveNewsPost(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await verifySession();
  if (!session || !isContentAdmin(session.role))
    return { error: "Unauthorized." };

  const id = String(formData.get("id") ?? "");
  const parsed = newsSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug") || undefined,
    excerpt: formData.get("excerpt") || undefined,
    body: formData.get("body"),
  });
  if (!parsed.success) {
    const first = Object.values(parsed.error.flatten().fieldErrors)[0]?.[0];
    return { error: first ?? "Invalid input." };
  }
  const d = parsed.data;
  const slug = slugify(d.slug || d.title);
  if (!slug) return { error: "Could not derive a slug from the title." };

  if (id) {
    await db
      .update(newsPosts)
      .set({ title: d.title.trim(), slug, excerpt: d.excerpt ?? null, body: d.body })
      .where(eq(newsPosts.id, id));
  } else {
    const clash = await db
      .select({ id: newsPosts.id })
      .from(newsPosts)
      .where(eq(newsPosts.slug, slug))
      .limit(1);
    if (clash.length) return { error: "A post with that slug already exists." };
    await db.insert(newsPosts).values({
      title: d.title.trim(),
      slug,
      excerpt: d.excerpt ?? null,
      body: d.body,
    });
  }

  revalidatePath("/dashboard/admin/news");
  revalidatePath("/news");
  revalidatePath(`/news/${slug}`);
  revalidatePath("/");
  return { success: id ? "Post updated." : "Post published." };
}

export async function deleteNewsPost(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await verifySession();
  if (!session || !isContentAdmin(session.role))
    return { error: "Unauthorized." };

  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Invalid input." };
  await db.delete(newsPosts).where(eq(newsPosts.id, id));

  revalidatePath("/dashboard/admin/news");
  revalidatePath("/news");
  revalidatePath("/");
  return { success: "Post deleted." };
}

export async function markMessageRead(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await verifySession();
  if (!session || !isContentAdmin(session.role))
    return { error: "Unauthorized." };

  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Invalid input." };
  await db.update(contactMessages).set({ read: true }).where(eq(contactMessages.id, id));

  revalidatePath("/dashboard/admin/news");
  return { success: "Message marked as read." };
}
