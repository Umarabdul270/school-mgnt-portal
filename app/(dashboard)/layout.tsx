import { redirect } from "next/navigation";
import Link from "next/link";
import { verifySession, getCurrentUser } from "@/lib/dal";
import { isAdmin, ROLE_LABELS } from "@/lib/auth/rbac";
import { logout } from "@/app/actions/auth";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: LayoutProps<"/">) {
  const session = await verifySession();
  if (!session) redirect("/login");

  const user = await getCurrentUser();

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
        <aside className="hidden w-56 border-r border-slate-200 bg-white p-4 md:block">
          <nav className="space-y-1 text-sm">
            <Link
              href="/"
              className="block rounded-lg px-3 py-2 text-slate-700 hover:bg-slate-100"
            >
              Dashboard
            </Link>
            {isAdmin(session.role) && (
              <Link
                href="/admin"
                className="block rounded-lg px-3 py-2 text-slate-700 hover:bg-slate-100"
              >
                Administration
              </Link>
            )}
          </nav>
        </aside>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
