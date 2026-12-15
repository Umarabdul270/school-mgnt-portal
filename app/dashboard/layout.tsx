import { redirect } from "next/navigation";
import Link from "next/link";
import { verifySession, getCurrentUser } from "@/lib/dal";
import { isAdmin, ROLE_LABELS } from "@/lib/auth/rbac";
import type { Role } from "@/db/schema";
import { logout } from "@/app/actions/auth";

export const dynamic = "force-dynamic";

type NavLink = { href: string; label: string };

const NAV: Record<Role, NavLink[]> = {
  SUPER_ADMIN: [
    { href: "/dashboard/admin", label: "Administration" },
    { href: "/dashboard/admin/admissions", label: "Admissions" },
    { href: "/dashboard/admin/students", label: "Students" },
    { href: "/dashboard/admin/recruitment", label: "Recruitment" },
    { href: "/dashboard/admin/teachers", label: "Teachers" },
    { href: "/dashboard/admin/classes", label: "Classes" },
    { href: "/dashboard/admin/subjects", label: "Subjects" },
    { href: "/dashboard/admin/assessment-types", label: "Assessment & Grading" },
    { href: "/dashboard/admin/enrollment", label: "Enrollment" },
    { href: "/dashboard/admin/assignments", label: "Teacher Assignments" },
    { href: "/dashboard/admin/report-cards", label: "Report Cards" },
    { href: "/dashboard/admin/news", label: "News & Content" },
  ],
  ADMIN: [
    { href: "/dashboard/admin", label: "Administration" },
    { href: "/dashboard/admin/admissions", label: "Admissions" },
    { href: "/dashboard/admin/students", label: "Students" },
    { href: "/dashboard/admin/recruitment", label: "Recruitment" },
    { href: "/dashboard/admin/teachers", label: "Teachers" },
    { href: "/dashboard/admin/classes", label: "Classes" },
    { href: "/dashboard/admin/subjects", label: "Subjects" },
    { href: "/dashboard/admin/assessment-types", label: "Assessment & Grading" },
    { href: "/dashboard/admin/enrollment", label: "Enrollment" },
    { href: "/dashboard/admin/assignments", label: "Teacher Assignments" },
    { href: "/dashboard/admin/report-cards", label: "Report Cards" },
    { href: "/dashboard/admin/news", label: "News & Content" },
  ],
  ADMISSION_OFFICER: [
    { href: "/dashboard/admin/admissions", label: "Admissions" },
    { href: "/dashboard/admin/students", label: "Students" },
    { href: "/dashboard/admin/classes", label: "Classes" },
    { href: "/dashboard/admin/enrollment", label: "Enrollment" },
  ],
  RECRUITMENT_OFFICER: [
    { href: "/dashboard/admin/recruitment", label: "Recruitment" },
    { href: "/dashboard/admin/teachers", label: "Teachers" },
  ],
  FINANCE_OFFICER: [],
  CONTENT_ADMIN: [
    { href: "/dashboard/admin/news", label: "News & Content" },
  ],
  TEACHER: [
    { href: "/dashboard/teacher", label: "My Classes" },
    { href: "/dashboard/teacher/attendance", label: "Mark Attendance" },
    { href: "/dashboard/teacher/results", label: "Enter Results" },
  ],
  STUDENT: [
    { href: "/dashboard/student", label: "Dashboard" },
    { href: "/dashboard/student/report-card", label: "My Report Card" },
  ],
  PARENT: [],
};

export default async function DashboardLayout({
  children,
}: LayoutProps<"/">) {
  const session = await verifySession();
  if (!session) redirect("/login");

  const user = await getCurrentUser();
  const links = NAV[session.role];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3">
        <div className="text-sm font-semibold text-slate-900">
          School Management Portal
        </div>
        <div className="flex items-center gap-4 text-sm">
          {user && (
            <span className="text-slate-600">
              {user.firstName} {user.lastName}
              <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                {ROLE_LABELS[user.role]}
              </span>
            </span>
          )}
          <form action={logout}>
            <button
              type="submit"
              className="rounded-lg border border-slate-300 px-3 py-1 text-slate-700 transition hover:bg-slate-50"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      <div className="flex flex-1">
        <aside className="hidden w-56 shrink-0 border-r border-slate-200 bg-white p-4 md:block">
          <nav className="space-y-1 text-sm">
            <Link
              href="/dashboard"
              className="block rounded-lg px-3 py-2 text-slate-700 hover:bg-slate-100"
            >
              Dashboard
            </Link>
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="block rounded-lg px-3 py-2 text-slate-700 hover:bg-slate-100"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </aside>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
