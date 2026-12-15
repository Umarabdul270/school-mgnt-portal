import Link from "next/link";
import { verifySession, getCurrentUser } from "@/lib/dal";
import {
  isAdmin,
  isAdmissionOfficer,
  isRecruitmentOfficer,
  isContentAdmin,
  ROLE_LABELS,
} from "@/lib/auth/rbac";
import {
  getCurrentSession,
  getTeacherProfileId,
  getTeacherAssignments,
  getAdminStats,
  getStudentProfileByUser,
  getStudentClassName,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function DashboardHome() {
  const session = await verifySession();
  if (!session) return null;
  const user = await getCurrentUser();
  if (!user) return null;

  if (isAdmin(session.role)) {
    const current = await getCurrentSession();
    const stats = current ? await getAdminStats(current.id) : null;
    return (
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Welcome, {user.firstName}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          You are signed in as{" "}
          <span className="font-medium">{ROLE_LABELS[user.role]}</span>.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <Stat label="Students" value={stats?.students ?? 0} />
          <Stat label="Teachers" value={stats?.teachers ?? 0} />
          <Stat label="Classes" value={stats?.classes ?? 0} />
          <Stat label="Subjects" value={stats?.subjects ?? 0} />
          <Stat label="Enrollments" value={stats?.enrollments ?? 0} />
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <QuickLink href="/dashboard/admin/enrollment" title="Enrollment" desc="Assign students to classes." />
          <QuickLink href="/dashboard/admin/assignments" title="Teacher assignments" desc="Assign teachers to subjects." />
          <QuickLink href="/dashboard/admin/assessment-types" title="Assessment & grading" desc="CA/Exam types and grade bands." />
        </div>
      </div>
    );
  }

  if (session.role === "TEACHER") {
    const teacherId = await getTeacherProfileId(session.userId);
    const current = await getCurrentSession();
    const assignments = teacherId && current
      ? await getTeacherAssignments(teacherId, current.id)
      : [];
    const classNames = Array.from(
      new Map(assignments.map((a) => [a.classId, a.className])).values(),
    );
    return (
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Welcome, {user.firstName}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Your classes this session:
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {classNames.map((c) => (
            <span
              key={c}
              className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700"
            >
              {c}
            </span>
          ))}
          {classNames.length === 0 && (
            <span className="text-sm text-slate-500">
              No classes assigned yet.
            </span>
          )}
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <QuickLink href="/dashboard/teacher/attendance" title="Mark attendance" desc="Record daily class attendance." />
          <QuickLink href="/dashboard/teacher/results" title="Enter results" desc="Record CA and exam scores." />
        </div>
      </div>
    );
  }

  // Officer roles (admissions / recruitment / finance / content) & parents.
  if (session.role !== "STUDENT") {
    const links: { href: string; title: string; desc: string }[] = [];
    if (isAdmissionOfficer(session.role)) {
      links.push(
        {
          href: "/dashboard/admin/admissions",
          title: "Admissions",
          desc: "Review and process applications.",
        },
        {
          href: "/dashboard/admin/students",
          title: "Students",
          desc: "Register and manage students.",
        },
      );
    }
    if (isRecruitmentOfficer(session.role)) {
      links.push({
        href: "/dashboard/admin/recruitment",
        title: "Recruitment",
        desc: "Vacancies and teacher applications.",
      });
    }
    if (isContentAdmin(session.role)) {
      links.push({
        href: "/dashboard/admin/news",
        title: "News & Content",
        desc: "Publish announcements for the website.",
      });
    }
    return (
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Welcome, {user.firstName}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          You are signed in as{" "}
          <span className="font-medium">{ROLE_LABELS[user.role]}</span>.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {links.map((l) => (
            <QuickLink key={l.href} href={l.href} title={l.title} desc={l.desc} />
          ))}
        </div>
        {links.length === 0 && (
          <p className="mt-8 text-sm text-slate-500">
            No modules are assigned to your role yet.
          </p>
        )}
      </div>
    );
  }

  // Student
  const sp = await getStudentProfileByUser(session.userId);
  const current = await getCurrentSession();
  const className =
    sp && current
      ? await getStudentClassName(sp.profile.id, current.id)
      : null;

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-900">
        Welcome, {user.firstName}
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        You are signed in as Student.
        {className && (
          <>
            {" "}
            Class: <span className="font-medium">{className}</span>
          </>
        )}
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <QuickLink href="/dashboard/student/report-card" title="My report card" desc="View your term results." />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="text-2xl font-semibold text-slate-900">{value}</div>
      <div className="mt-1 text-xs uppercase tracking-wide text-slate-500">
        {label}
      </div>
    </div>
  );
}

function QuickLink({
  href,
  title,
  desc,
}: {
  href: string;
  title: string;
  desc: string;
}) {
  return (
    <Link
      href={href}
      className="block rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-slate-300 hover:shadow-sm"
    >
      <div className="text-sm font-semibold text-slate-900">{title}</div>
      <div className="mt-1 text-sm text-slate-500">{desc}</div>
    </Link>
  );
}
