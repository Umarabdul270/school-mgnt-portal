import Link from "next/link";
import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import { verifySession } from "@/lib/dal";
import { isContentAdmin } from "@/lib/auth/rbac";
import { db } from "@/lib/db";
import { contactMessages, newsPosts } from "@/db/schema";
import { NewsManager, MarkReadButton } from "./news-manager";

export const dynamic = "force-dynamic";

export default async function NewsAdminPage() {
  const session = await verifySession();
  if (!session) redirect("/login");
  if (!isContentAdmin(session.role)) redirect("/dashboard");

  const [posts, messages] = await Promise.all([
    db.select().from(newsPosts).orderBy(desc(newsPosts.publishedAt)),
    db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)),
  ]);

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-slate-900">
          Website content
        </h1>
        <Link href="/news" className="text-sm text-slate-600 underline">
          View public news page
        </Link>
      </div>

      <div className="mt-6">
        <NewsManager posts={posts} />
      </div>

      <section className="mt-8 rounded-2xl border border-slate-200 p-4">
        <h2 className="text-base font-semibold text-slate-900">
          Contact enquiries
        </h2>
        <ul className="mt-3 space-y-2">
          {messages.map((m) => (
            <li
              key={m.id}
              className={`rounded-xl border px-4 py-3 text-sm ${
                m.read ? "border-slate-100 bg-white" : "border-amber-200 bg-amber-50"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-medium text-slate-800">
                  {m.name}
                  <span className="ml-2 font-normal text-slate-500">
                    {m.email}
                    {m.phone && ` · ${m.phone}`}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-400">
                    {new Date(m.createdAt).toLocaleString()}
                  </span>
                  {!m.read && <MarkReadButton id={m.id} />}
                </div>
              </div>
              <p className="mt-2 whitespace-pre-line text-slate-600">
                {m.message}
              </p>
            </li>
          ))}
          {messages.length === 0 && (
            <li className="text-sm text-slate-400">No enquiries yet.</li>
          )}
        </ul>
      </section>
    </div>
  );
}
