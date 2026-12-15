import { redirect } from "next/navigation";
import Link from "next/link";
import { verifySession } from "@/lib/dal";
import { isAdmin } from "@/lib/auth/rbac";
import { getCurrentSession, getAdminStats } from "@/lib/queries";

export const dynamic = "force-dynamic";

const SECTIONS = [
  { href: "/dashboard/admin/admissions", title: "Admissions", desc: "Review and process applications." },
  { href: "/dashboard/admin/recruitment", title: "Recruitment", desc: "Vacancies and teacher applications." },
  { href: "/dashboard/admin/news", title: "Website Content", desc: "News, announcements and enquiries." },
  { href: "/dashboard/admin/students", title: "Students", desc: "Create student logins and profiles." },
  { href: "/dashboard/admin/teachers", title: "Teachers", desc: "Create teacher logins and profiles." },
  { href: "/dashboard/admin/classes", title: "Classes", desc: "Create classes per level/session." },
  { href: "/dashboard/admin/subjects", title: "Subjects", desc: "Manage the subject catalogue." },
  { href: "/dashboard/admin/assessment-types", title: "Assessment & Grading", desc: "CA/Exam types and grade bands." },
  { href: "/dashboard/admin/enrollment", title: "Enrollment", desc: "Assign students to classes." },
  { href: "/dashboard/admin/assignments", title: "Teacher Assignments", desc: "Assign teachers to subjects/classes." },
  { href: "/dashboard/admin/report-cards", title: "Report Cards", desc: "View class term report cards." },
];

export default async function AdminPage() {
  const session = await verifySession();
  if (!session) redirect("/login");
  if (!isAdmin(session.role)) redirect("/dashboard");

  const current = await getCurrentSession();
  const stats = current ? await getAdminStats(current.id) : null;

  return (
    <div>
      <h1 className="text-lg font-semibold text-slate-900">Administration</h1>
      <p className="mt-1 text-sm text-slate-600">
        {current
          ? `Active session: ${current.name}. `
          : "No active academic session set. "}
        Manage the school's people, structure, and grading.
      </p>

      {stats && (
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          <Badge label="Students" value={stats.students} />
          <Badge label="Applications" value={stats.applications} />
          <Badge label="Job applications" value={stats.jobApplications} />
          <Badge label="Teachers" value={stats.teachers} />
          <Badge label="Classes" value={stats.classes} />
          <Badge label="Subjects" value={stats.subjects} />
          <Badge label="Enrollments" value={stats.enrollments} />
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SECTIONS.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="block rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-slate-300 hover:shadow-sm"
          >
            <div className="text-sm font-semibold text-slate-900">
              {s.title}
            </div>
            <div className="mt-1 text-sm text-slate-500">{s.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function Badge({ label, value }: { label: string; value: number }) {
  return (
    <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
      <span className="font-semibold">{value}</span> {label}
    </span>
  );
}
