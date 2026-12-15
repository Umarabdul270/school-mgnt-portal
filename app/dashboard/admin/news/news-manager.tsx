"use client";

import { useActionState, useState } from "react";
import {
  deleteNewsPost,
  markMessageRead,
  saveNewsPost,
} from "@/app/actions/content";
import type { ActionState } from "@/lib/action-types";

type Post = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  body: string;
};

const inputCls =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none";

export function NewsManager({ posts }: { posts: Post[] }) {
  const [saveState, saveAction, saving] = useActionState<ActionState, FormData>(
    saveNewsPost,
    undefined,
  );
  const [delState, delAction, deleting] = useActionState<ActionState, FormData>(
    deleteNewsPost,
    undefined,
  );
  const [editing, setEditing] = useState<Post | null>(null);

  const message = saveState?.success ?? saveState?.error ?? delState?.success ?? delState?.error;

  return (
    <section className="rounded-2xl border border-slate-200 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900">
          News & announcements
        </h2>
        <button
          type="button"
          onClick={() => setEditing(editing ? null : ({} as Post))}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
        >
          {editing ? "Cancel" : "+ New post"}
        </button>
      </div>

      {message && (
        <div
          className={`mt-3 rounded-lg px-3 py-2 text-sm ${
            saveState?.success || delState?.success
              ? "border border-green-200 bg-green-50 text-green-700"
              : "border border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {message}
        </div>
      )}

      {editing !== null && (
        <form action={saveAction} className="mt-4 space-y-3 rounded-xl bg-slate-50 p-4">
          {editing.id && <input type="hidden" name="id" value={editing.id} />}
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Title<span className="text-red-500"> *</span>
              <input
                name="title"
                required
                defaultValue={editing.title ?? ""}
                className={inputCls}
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Slug (optional)
              <input
                name="slug"
                defaultValue={editing.slug ?? ""}
                placeholder="auto from title"
                className={inputCls}
              />
            </label>
          </div>
          <label className="block text-sm font-medium text-slate-700">
            Excerpt
            <input name="excerpt" defaultValue={editing.excerpt ?? ""} className={inputCls} />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Body<span className="text-red-500"> *</span>
            <textarea
              name="body"
              required
              rows={5}
              defaultValue={editing.body ?? ""}
              className={inputCls}
            />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {saving ? "Saving…" : editing.id ? "Update post" : "Publish post"}
          </button>
        </form>
      )}

      <ul className="mt-4 space-y-2">
        {posts.map((p) => (
          <li
            key={p.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 px-4 py-3"
          >
            <div>
              <div className="text-sm font-medium text-slate-900">{p.title}</div>
              <div className="text-xs text-slate-400">/news/{p.slug}</div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(p)}
                className="rounded-lg border border-slate-300 px-3 py-1 text-xs text-slate-700 hover:bg-slate-50"
              >
                Edit
              </button>
              <form action={delAction}>
                <input type="hidden" name="id" value={p.id} />
                <button
                  type="submit"
                  disabled={deleting}
                  className="rounded-lg border border-red-200 px-3 py-1 text-xs text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  Delete
                </button>
              </form>
            </div>
          </li>
        ))}
        {posts.length === 0 && (
          <li className="text-sm text-slate-400">No posts yet.</li>
        )}
      </ul>
    </section>
  );
}

export function MarkReadButton({ id }: { id: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    markMessageRead,
    undefined,
  );
  if (state?.success) {
    return <span className="text-xs text-green-700">✓ Read</span>;
  }
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg border border-slate-300 px-2 py-1 text-xs text-slate-700 hover:bg-slate-50 disabled:opacity-50"
      >
        {pending ? "…" : "Mark read"}
      </button>
    </form>
  );
}
