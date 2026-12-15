import type { Role } from "@/db/schema";

export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  TEACHER: "Teacher",
  STUDENT: "Student",
  PARENT: "Parent",
  ADMISSION_OFFICER: "Admission Officer",
  RECRUITMENT_OFFICER: "Recruitment Officer",
  FINANCE_OFFICER: "Finance Officer",
  CONTENT_ADMIN: "Content Admin",
};

// Roles permitted to use the full administration surface.
export const ADMIN_ROLES: Role[] = ["SUPER_ADMIN", "ADMIN"];

export function isAdmin(role: Role | null | undefined): boolean {
  return !!role && ADMIN_ROLES.includes(role);
}

/** Full admin surface OR the officer role that owns admissions + registration. */
export function isAdmissionOfficer(role: Role | null | undefined): boolean {
  return !!role && ["SUPER_ADMIN", "ADMIN", "ADMISSION_OFFICER"].includes(role);
}

/** Full admin surface OR the recruitment officer. */
export function isRecruitmentOfficer(role: Role | null | undefined): boolean {
  return (
    !!role && ["SUPER_ADMIN", "ADMIN", "RECRUITMENT_OFFICER"].includes(role)
  );
}

/** Full admin surface OR the content administrator (website news/pages). */
export function isContentAdmin(role: Role | null | undefined): boolean {
  return !!role && ["SUPER_ADMIN", "ADMIN", "CONTENT_ADMIN"].includes(role);
}

/** Full admin surface OR the finance officer (payments — deferred module). */
export function isFinanceOfficer(role: Role | null | undefined): boolean {
  return !!role && ["SUPER_ADMIN", "ADMIN", "FINANCE_OFFICER"].includes(role);
}
