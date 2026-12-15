import type { Role } from "@/db/schema";

export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  TEACHER: "Teacher",
  STUDENT: "Student",
  PARENT: "Parent",
};

// Roles permitted to use the administration surface.
export const ADMIN_ROLES: Role[] = ["SUPER_ADMIN", "ADMIN"];

export function isAdmin(role: Role | null | undefined): boolean {
  return !!role && ADMIN_ROLES.includes(role);
}
