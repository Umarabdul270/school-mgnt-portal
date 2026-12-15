# School Management Portal — Build Plan

> **Implementation note (deviations from the original plan, decided during build):**
> - **ORM is Drizzle, not Prisma.** Prisma's engine binaries download from
>   `binaries.prisma.sh`, which is firewalled in this environment, so `prisma
>   generate` cannot run here. Drizzle + the pure-JS `postgres` driver needs no
>   binaries and deploys to Vercel identically. Schema: `db/schema.ts`;
>   migrations: `db/migrations/`.
> - **`cacheComponents` is disabled** in `next.config.ts` for predictable dynamic
>   rendering of an auth-gated app.
> - **Auth is self-contained** (signed `jose` JWT in an httpOnly cookie) instead of
>   Auth.js, to avoid Next.js 16 compatibility risk.

> A secondary-school management portal. This document is the agreed plan for the
> first milestone (Core MVP) and the architecture that supports later modules.

## 1. Decisions (from planning session)

| Area | Decision |
|------|----------|
| Stack | **Next.js (App Router, TypeScript) full-stack** — API routes + Server Components, deployed to Vercel |
| Database | **PostgreSQL** + **Prisma** ORM |
| Auth | **Auth.js (NextAuth v5)** with role-based access control (RBAC) |
| UI | **Tailwind CSS** + **shadcn/ui**, **React Hook Form** + **Zod** validation |
| Files | **Google Drive** (connected app) for document/attachment storage |
| Scope | **Core MVP** (see §3) |
| Region | **Configurable** — levels, terms, and grading scales are data, not code, so Nigerian (JSS/SS, 3 terms) and other systems both work |

## 2. Guiding principles (standard practices)

- **Data over code for locale rules** — don't hardcode "JSS1" or "3 terms". Model
  levels, terms, and grading scales as configurable rows so the same app serves
  any secondary-school system.
- **RBAC everywhere** — every route, server action, and API handler checks the
  caller's role. No client-side-only gating.
- **Server Components by default**, Client Components only where interactivity is
  needed; mutations go through typed Server Actions.
- **Validation at the edge of trust** — Zod schemas shared between client and
  server; never trust the client.
- **Thin, typed data layer** — Prisma client accessed via a single `db` instance;
  repositories/services keep page code clean.
- **Migrations are source of truth** — schema changes only via `prisma migrate`.
- **Secure secrets** — all secrets in Vercel env vars + `.env` (gitignored); never
  commit credentials.
- **Audit & soft-delete** — critical entities carry `createdAt/updatedAt` and
  `deletedAt` where reversible; important mutations are logged.

## 3. Core MVP scope

Included in the first milestone:

1. **Authentication & RBAC** — login/logout, session, 5 roles:
   `SUPER_ADMIN`, `ADMIN`, `TEACHER`, `STUDENT`, `PARENT`.
2. **User & profile management** — create/manage users; teacher, student, parent
   profiles and parent–student linkage.
3. **Academic structure (configurable)** — academic sessions, terms (count
   configurable), class levels/groups, classes/sections, subjects.
4. **Enrollment** — assign students to a class per session; assign teachers to
   subjects/classes.
5. **Attendance** — daily per-class marking (present/absent/late), with simple
   summaries.
6. **Examinations & results** — define assessment types (e.g. CA + exam), enter
   scores, compute totals against a configurable grading scale, and render a
   basic report card per student per term.
7. **Role-based dashboards** — landing pages/summaries for each role.

Explicitly **out of scope** for MVP (later milestones): fees/billing, full parent
portal messaging, timetable builder, library, transport, hostel, advanced
analytics. The schema leaves room for these.

## 4. Proposed data model (configurable core)

> All "locale" specifics (level names, term count, grade boundaries) are rows.

- **AcademicSession** — `name` (e.g. "2025/2026"), `startDate`, `endDate`, `isCurrent`
- **Term** — `sessionId`, `name` (e.g. "First Term"), `order`, `startDate`, `endDate`
- **LevelGroup** — `name` (e.g. "JSS", "SS", or "Grade 7-9"), `order`
- **Level** — `levelGroupId`, `name` (e.g. "JSS1", "Grade 7")
- **Class** — `levelId`, `name` (e.g. "JSS1A"), `academicSessionId`
- **Subject** — `name`, `code`
- **User** — `email` (unique), `passwordHash`, `role`, profile fields
- **TeacherProfile** — `userId`, contact, etc.
- **StudentProfile** — `userId`, `admissionNo`, `dob`, guardian info
- **ParentProfile** — `userId`, contact
- **GuardianLink** — `parentId`, `studentId`, `relationship`
- **Enrollment** — `studentId`, `classId`, `sessionId` (unique per student/session)
- **SubjectAssignment** — `teacherId`, `subjectId`, `classId`, `sessionId`
- **AttendanceRecord** — `classId`, `studentId`, `date`, `status`, `markedById`
- **AssessmentType** — `name` (e.g. "Continuous Assessment", "Exam"), `weight`
- **Result** — `enrollmentId`, `subjectAssignmentId`, `assessmentTypeId`, `score`
- **GradingScale** — `name`, `minScore`, `maxScore`, `grade`, `remark`, `points`

## 5. Proposed project structure

```
school-mgnt-portal/
├─ app/
│  ├─ (auth)/login/            # login page
│  ├─ (dashboard)/             # role-aware layout + dashboards
│  │   ├─ admin/               # admin views (users, structure)
│  │   ├─ teacher/
│  │   ├─ student/
│  │   └─ parent/
│  ├─ api/                     # route handlers (if needed beyond actions)
│  └─ layout.tsx, globals.css
├─ components/ui/              # shadcn/ui primitives
├─ components/                 # feature components
├─ lib/
│  ├─ db.ts                    # Prisma client singleton
│  ├─ auth.ts                  # Auth.js config
│  ├─ rbac.ts                  # role guards / helpers
│  └─ validation/             # Zod schemas
├─ server/                     # services/repositories (typed data access)
├─ prisma/
│  ├─ schema.prisma
│  └─ seed.ts                  # seed session/term/level/subject + admin user
├─ types/
├─ .env.example
├─ README.md
└─ PLAN.md
```

## 6. Build phases (recommended order)

**Phase 0 — Scaffold & tooling**
- `create-next-app` (TS, App Router, Tailwind, ESLint). Add Prisma, Auth.js,
  Zod, React Hook Form, shadcn/ui.
- `.env.example`, gitignore, Vercel project config, basic CI lint/typecheck.

**Phase 1 — Database & auth foundation**
- Author `prisma/schema.prisma` (§4) and initial migration.
- `prisma/seed.ts`: default session/terms/levels/subjects + first SUPER_ADMIN.
- Auth.js setup with credentials provider + RBAC helpers; middleware to protect
  `(dashboard)` routes by role.

**Phase 2 — Admin: academic structure & users**
- CRUD for sessions, terms, levels/groups, classes, subjects.
- User management + teacher/student/parent profile creation + guardian links.

**Phase 3 — Enrollment & assignments**
- Enroll students into classes per session.
- Assign teachers to subjects/classes.

**Phase 4 — Attendance**
- Teacher marks daily attendance per class; view/absence summaries.

**Phase 5 — Exams & report cards**
- Define assessment types + grading scale; enter scores; compute totals/grades;
  render student report card per term.

**Phase 6 — Dashboards & polish**
- Role-based landing dashboards; empty/loading/error states; responsive checks.

**Phase 7 — Deploy**
- Wire Vercel project, provision Postgres (e.g. Vercel Postgres / Neon), set env
  secrets, run migrate + seed in production, verify auth flows.

## 7. Security checklist
- Bcrypt/argon2 password hashing; HTTP-only session cookies; CSRF-safe actions.
- RBAC enforced server-side on every action/route.
- Input validation via Zod; parameterized queries via Prisma (no raw SQL).
- Rate-limit login; generic auth failures; secure headers (Next.js defaults + CSP).
- `.env` gitignored; secrets only in Vercel.

## 8. Open items to confirm during build
- Password reset / email verification flow (provider?).
- Google Drive usage specifics (which docs: admission forms, report exports?).
- Hosting/Postgres provider for production (Vercel Postgres vs Neon vs Supabase).
- Branding (school name/logo) for login & report cards.
