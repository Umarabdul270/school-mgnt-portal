import Link from "next/link";
import { notFound } from "next/navigation";
import { getNewsBySlug } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function NewsItemPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getNewsBySlug(slug);
  if (!post) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/news" className="text-sm text-slate-600 underline">
        ← All news
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">{post.title}</h1>
      <div className="mt-1 text-sm text-slate-400">
        {new Date(post.publishedAt).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })}
      </div>
      <article className="mt-6 whitespace-pre-line leading-relaxed text-slate-700">
        {post.body}
      </article>
    </div>
  );
}
