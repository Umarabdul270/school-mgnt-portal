"use client";

import { useActionState } from "react";
import { createStudent, type ActionState } from "@/app/actions/students";

const field =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10";
const label = "block text-sm font-medium text-slate-700";
const legend = "text-sm font-semibold text-slate-900";

type ClassOption = { id: string; name: string };

export default function StudentForm({ classes }: { classes: ClassOption[] }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    createStudent,
    undefined,
  );

  return (
    <form action={formAction} className="space-y-4">
      {/* A. Student information */}
      <fieldset className="space-y-3">
        <legend className={legend}>A. Student information</legend>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={label} htmlFor="firstName">
              Full name — first<span className="text-red-500"> *</span>
            </label>
            <input id="firstName" name="firstName" required className={field} />
          </div>
          <div>
            <label className={label} htmlFor="lastName">
              Last<span className="text-red-500"> *</span>
            </label>
            <input id="lastName" name="lastName" required className={field} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={label} htmlFor="dateOfBirth">
              Date of birth
            </label>
            <input id="dateOfBirth" name="dateOfBirth" type="date" className={field} />
          </div>
          <div>
            <label className={label} htmlFor="gender">
              Gender
            </label>
            <select id="gender" name="gender" className={field} defaultValue="">
              <option value="">—</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>
        </div>
        <div>
          <label className={label} htmlFor="address">
            Residential address
          </label>
          <textarea id="address" name="address" rows={2} className={field} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={label} htmlFor="photo">
              Passport photograph
            </label>
            <input
              id="photo"
              name="photo"
              type="file"
              accept=".jpg,.jpeg,.png"
              className="mt-1 block w-full text-sm text-slate-500 file:mr-2 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-slate-700"
            />
          </div>
          <div>
            <label className={label} htmlFor="previousSchool">
              Previous school (if any)
            </label>
            <input id="previousSchool" name="previousSchool" className={field} />
          </div>
        </div>
      </fieldset>

      {/* B. Parent / guardian information */}
      <fieldset className="space-y-3">
        <legend className={legend}>B. Parent / guardian information</legend>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={label} htmlFor="fatherName">
              Father&rsquo;s name
            </label>
            <input id="fatherName" name="fatherName" className={field} />
          </div>
          <div>
            <label className={label} htmlFor="motherName">
              Mother&rsquo;s name
            </label>
            <input id="motherName" name="motherName" className={field} />
          </div>
          <div>
            <label className={label} htmlFor="guardianName">
              Guardian&rsquo;s name (where applicable)
            </label>
            <input id="guardianName" name="guardianName" className={field} />
          </div>
          <div>
            <label className={label} htmlFor="email">
              Login email<span className="text-red-500"> *</span>
            </label>
            <input id="email" name="email" type="email" required className={field} />
          </div>
          <div>
            <label className={label} htmlFor="guardianPhone">
              Primary phone
            </label>
            <input id="guardianPhone" name="guardianPhone" type="tel" className={field} />
          </div>
          <div>
            <label className={label} htmlFor="altPhone">
              Alternative phone
            </label>
            <input id="altPhone" name="altPhone" type="tel" className={field} />
          </div>
          <div>
            <label className={label} htmlFor="guardianEmail">
              Guardian email
            </label>
            <input id="guardianEmail" name="guardianEmail" type="email" className={field} />
          </div>
          <div>
            <label className={label} htmlFor="emergencyContact">
              Emergency contact
            </label>
            <input id="emergencyContact" name="emergencyContact" className={field} />
          </div>
          <div className="col-span-2">
            <label className={label} htmlFor="guardianAddress">
              Guardian residential address
            </label>
            <textarea id="guardianAddress" name="guardianAddress" rows={2} className={field} />
          </div>
        </div>
      </fieldset>

      {/* C. Academic information */}
      <fieldset className="space-y-3">
        <legend className={legend}>C. Academic information</legend>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={label} htmlFor="admissionNo">
              Admission number (blank = auto)
            </label>
            <input
              id="admissionNo"
              name="admissionNo"
              placeholder="ADM/2026/0001"
              className={field}
            />
          </div>
          <div>
            <label className={label} htmlFor="admissionDate">
              Admission date
            </label>
            <input
              id="admissionDate"
              name="admissionDate"
              type="date"
              className={field}
            />
          </div>
          <div>
            <label className={label} htmlFor="classId">
              Assign class (current session)
            </label>
            <select id="classId" name="classId" className={field} defaultValue="">
              <option value="">— enroll later —</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="password">
              Password (optional)
            </label>
            <input
              id="password"
              name="password"
              type="text"
              placeholder="Default: ChangeMe123!"
              className={field}
            />
          </div>
        </div>
        <p className="text-xs text-slate-400">
          Session and term follow the active academic session; educational level
          is implied by the class selected.
        </p>
      </fieldset>

      {/* D. Additional information */}
      <fieldset className="space-y-3">
        <legend className={legend}>D. Additional information</legend>
        <div>
          <label className={label} htmlFor="medicalNotes">
            Medical / emergency information (voluntary, access-restricted)
          </label>
          <textarea id="medicalNotes" name="medicalNotes" rows={2} className={field} />
        </div>
        <p className="text-xs text-slate-400">
          Supporting documents other than the photograph can be uploaded later
          from the student profile.
        </p>
      </fieldset>

      {state?.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state?.success && (
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
          {state.success}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-60"
      >
        {pending ? "Registering…" : "Register student"}
      </button>
    </form>
  );
}
