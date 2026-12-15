"use client";

import { useActionState } from "react";
import { submitContactMessage } from "@/app/actions/content";
import type { ActionState } from "@/lib/action-types";

const inputCls =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none";

export default function ContactForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    submitContactMessage,
    undefined,
  );

  if (state?.success) {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
        {state.success}
      </div>
    );
  }

  return (
    <form action={action} className="space-y-3">
      {state?.error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </div>
      )}
      <label className="block text-sm font-medium text-slate-700">
        Name<span className="text-red-500"> *</span>
        <input name="name" required className={inputCls} />
      </label>
      <label className="block text-sm font-medium text-slate-700">
        Email<span className="text-red-500"> *</span>
        <input name="email" type="email" required className={inputCls} />
      </label>
      <label className="block text-sm font-medium text-slate-700">
        Phone
        <input name="phone" type="tel" className={inputCls} />
      </label>
      <label className="block text-sm font-medium text-slate-700">
        Message<span className="text-red-500"> *</span>
        <textarea name="message" required rows={4} className={inputCls} />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
      >
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
