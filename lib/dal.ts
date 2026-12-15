import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users, type User, type Role } from "@/db/schema";
import { getSession } from "@/lib/auth/session";

export type Session = { userId: string; role: Role };

/**
 * Verify the current session and confirm the user still exists and is active.
 *
 * This is the single source of truth for "who is logged in" and MUST be called
 * from every protected Server Component, Server Action, and Route Handler.
 * Client-side UI gating is never sufficient on its own.
 */
export async function verifySession(): Promise<Session | null> {
  const session = await getSession();
  if (!session) return null;

  const rows = await db
    .select({ id: users.id, role: users.role, isActive: users.isActive })
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1);

  const user = rows[0];
  if (!user || !user.isActive) return null;
  return { userId: user.id, role: user.role };
}

export async function getCurrentUser(): Promise<User | null> {
  const session = await getSession();
  if (!session) return null;
  const rows = await db
    .select()
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1);
  return rows[0] ?? null;
}
