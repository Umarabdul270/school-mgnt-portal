import Link from "next/link";
import { listNews } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function NewsPage() {
  const posts = await listNews();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900">News & Events</h1>

      <div className="mt-8 space-y-4">
        {posts.map((p) => (
          <article
            key={p.id}
            className="rounded-2xl border border-slate-200 p-5"
          >
            <div className="text-xs text-slate-400">
              {new Date(p.publishedAt).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </div>
            <h2 className="mt-1 text-base font-semibold text-slate-900">
              <Link
                href={`/news/${p.slug}`}
                className="hover:underline"
              >
                {p.title}
              </Link>
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {p.excerpt ?? p.body.slice(0, 180)}
              {(p.excerpt ?? p.body.length > 180) && "…"}
            </p>
            <Link
              href={`/news/${p.slug}`}
              className="mt-2 inline-block text-sm text-slate-700 underline"
            >
              Read more
            </Link>
          </article>
        ))}
        {posts.length === 0 && (
          <p className="text-sm text-slate-500">
            No announcements yet — check back soon.
          </p>
        )}
      </div>
    </div>
  );
}
