"use client";

import { useActionState } from "react";
import { submitApplication } from "@/app/actions/admissions";
import type { ActionState } from "@/lib/action-types";

type ClassOption = { id: string; name: string };

const inputCls =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none";

function Field({
  label,
  name,
  type = "text",
  required,
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      {required && <span className="text-red-500"> *</span>}
      <input
        type={type}
        name={name}
        required={required}
        placeholder={placeholder}
        className={inputCls}
      />
    </label>
  );
}

export default function ApplyForm({ classes }: { classes: ClassOption[] }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    submitApplication,
    undefined,
  );

  if (state?.success) {
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-6">
        <div className="text-sm font-semibold text-green-800">
          Application received
        </div>
        <p className="mt-2 text-sm text-green-700">{state.success}</p>
        <a
          href="/admissions"
          className="mt-4 inline-block rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800"
        >
          Track your application
        </a>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-6">
      {state?.error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </div>
      )}

      <fieldset className="rounded-2xl border border-slate-200 p-4">
        <legend className="px-1 text-sm font-semibold text-slate-900">
          A. Child information
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Child's first name" name="childFirstName" required />
          <Field label="Child's last name" name="childLastName" required />
          <Field label="Date of birth" name="childDob" type="date" required />
          <label className="block text-sm font-medium text-slate-700">
            Gender
            <select name="gender" className={inputCls}>
              <option value="">Select…</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Class applying for<span className="text-red-500"> *</span>
            <select name="appliedClassId" required className={inputCls}>
              <option value="">Select a class…</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <Field
            label="Previous school (if any)"
            name="previousSchool"
            placeholder="e.g. Little Stars Nursery"
          />
        </div>
      </fieldset>

      <fieldset className="rounded-2xl border border-slate-200 p-4">
        <legend className="px-1 text-sm font-semibold text-slate-900">
          B. Parent / guardian information
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Guardian's first name" name="guardianFirstName" required />
          <Field label="Guardian's last name" name="guardianLastName" required />
          <label className="block text-sm font-medium text-slate-700">
            Relationship to child<span className="text-red-500"> *</span>
            <select
              name="guardianRelationship"
              required
              className={inputCls}
              defaultValue="Mother"
            >
              <option value="Father">Father</option>
              <option value="Mother">Mother</option>
              <option value="Guardian">Guardian</option>
              <option value="Other">Other</option>
            </select>
          </label>
          <Field
            label="Primary phone number"
            name="guardianPhone"
            type="tel"
            required
            placeholder="e.g. 0803 000 0000"
          />
          <Field
            label="Alternative phone"
            name="guardianAltPhone"
            type="tel"
          />
          <Field label="Email address" name="guardianEmail" type="email" />
          <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
            Residential address<span className="text-red-500"> *</span>
            <textarea
              name="guardianAddress"
              required
              rows={2}
              className={inputCls}
            />
          </label>
          <Field
            label="Emergency contact (name & phone)"
            name="emergencyContact"
          />
        </div>
      </fieldset>

      <fieldset className="rounded-2xl border border-slate-200 p-4">
        <legend className="px-1 text-sm font-semibold text-slate-900">
          C. Documents (optional now — may be requested during review)
        </legend>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block text-sm font-medium text-slate-700">
            Birth certificate
            <input
              type="file"
              name="docBirth"
              accept=".pdf,.jpg,.jpeg,.png"
              className="mt-1 block w-full text-sm text-slate-500 file:mr-2 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-slate-700"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Previous report
            <input
              type="file"
              name="docReport"
              accept=".pdf,.jpg,.jpeg,.png"
              className="mt-1 block w-full text-sm text-slate-500 file:mr-2 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-slate-700"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Passport photograph
            <input
              type="file"
              name="docPhoto"
              accept=".jpg,.jpeg,.png"
              className="mt-1 block w-full text-sm text-slate-500 file:mr-2 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-slate-700"
            />
          </label>
        </div>
      </fieldset>

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
      >
        {pending ? "Submitting…" : "Submit application"}
      </button>
    </form>
  );
}
