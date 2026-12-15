import Link from "next/link";
import type { ReactNode } from "react";
import { verifySession } from "@/lib/dal";

const SITE_NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/management", label: "Management" },
  { href: "/academics", label: "Academics" },
  { href: "/admissions", label: "Admissions" },
  { href: "/careers", label: "Careers" },
  { href: "/news", label: "News & Events" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact Us" },
];

export default async function SiteLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await verifySession();

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="text-base font-bold text-slate-900">
            School Management Portal
          </Link>
          <nav className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
            {SITE_NAV.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="hover:text-slate-900"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2 text-sm">
            {session ? (
              <Link
                href="/dashboard"
                className="rounded-lg bg-slate-900 px-3 py-1.5 font-medium text-white hover:bg-slate-800"
              >
                Dashboard
              </Link>
            ) : (
              <Link
                href="/login"
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-50"
              >
                Staff / Student sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-slate-500">
          <div className="flex flex-wrap gap-4">
            <Link href="/admissions" className="hover:text-slate-700">
              Admissions
            </Link>
            <Link href="/apply" className="hover:text-slate-700">
              Apply for Admission
            </Link>
            <Link href="/careers" className="hover:text-slate-700">
              Teaching Vacancies
            </Link>
            <Link href="/contact" className="hover:text-slate-700">
              Contact
            </Link>
          </div>
          <p className="mt-3">
            © {new Date().getFullYear()} School Management Portal. All rights
            reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
