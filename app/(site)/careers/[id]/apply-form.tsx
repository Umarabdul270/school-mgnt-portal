"use client";

import { useActionState } from "react";
import { submitTeacherApplication } from "@/app/actions/recruitment";
import type { ActionState } from "@/lib/action-types";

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

export default function JobApplyForm({ vacancyId }: { vacancyId: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    submitTeacherApplication,
    undefined,
  );

  if (state?.success) {
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-6">
        <div className="text-sm font-semibold text-green-800">
          Application received
        </div>
        <p className="mt-2 text-sm text-green-700">{state.success}</p>
        <p className="mt-2 text-xs text-green-600">
          Track your progress by calling the school office with your reference
          number.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="vacancyId" value={vacancyId} />

      {state?.error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </div>
      )}

      <fieldset className="rounded-2xl border border-slate-200 p-4">
        <legend className="px-1 text-sm font-semibold text-slate-900">
          Personal information
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name" name="firstName" required />
          <Field label="Last name" name="lastName" required />
          <Field label="Date of birth" name="dateOfBirth" type="date" />
          <label className="block text-sm font-medium text-slate-700">
            Gender
            <select name="gender" className={inputCls}>
              <option value="">Select…</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
            </select>
          </label>
          <Field label="Phone number" name="phone" type="tel" required />
          <Field label="Email address" name="email" type="email" required />
          <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
            Residential address
            <textarea name="address" rows={2} className={inputCls} />
          </label>
        </div>
      </fieldset>

      <fieldset className="rounded-2xl border border-slate-200 p-4">
        <legend className="px-1 text-sm font-semibold text-slate-900">
          Professional information
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Subject specialisation"
            name="subjectSpecialisation"
            placeholder="e.g. Mathematics, English"
          />
          <Field
            label="Years of experience"
            name="experienceYears"
            type="number"
            placeholder="e.g. 5"
          />
          <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
            Educational qualifications
            <span className="text-red-500"> *</span>
            <textarea
              name="qualifications"
              required
              rows={2}
              placeholder="e.g. B.Ed. English, NCE"
              className={inputCls}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
            Professional certifications
            <textarea
              name="certifications"
              rows={2}
              placeholder="e.g. TRCN registration"
              className={inputCls}
            />
          </label>
          <Field
            label="Previous institution"
            name="previousInstitution"
          />
          <label className="block text-sm font-medium text-slate-700">
            Referees (names & contacts)
            <textarea name="referees" rows={2} className={inputCls} />
          </label>
        </div>
      </fieldset>

      <fieldset className="rounded-2xl border border-slate-200 p-4">
        <legend className="px-1 text-sm font-semibold text-slate-900">
          Documents
        </legend>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block text-sm font-medium text-slate-700">
            CV<span className="text-red-500"> *</span>
            <input
              type="file"
              name="cv"
              required
              accept=".pdf,.doc,.docx"
              className="mt-1 block w-full text-sm text-slate-500 file:mr-2 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-slate-700"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Certificates (multiple allowed)
            <input
              type="file"
              name="certificates"
              multiple
              accept=".pdf,.jpg,.jpeg,.png"
              className="mt-1 block w-full text-sm text-slate-500 file:mr-2 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-slate-700"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Passport photograph
            <input
              type="file"
              name="photo"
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
