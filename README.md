# School Management Portal

A secondary-school management portal built with **Next.js (App Router)**,
**PostgreSQL + Prisma**, and **Tailwind CSS**. See [`PLAN.md`](./PLAN.md) for the
full architecture and build phases.

## Stack

- **Next.js 16** (App Router, TypeScript, Turbopack) — deployed to Vercel
- **PostgreSQL** via **Drizzle ORM** (pure-JS `postgres` driver — no native
  engine binaries, so it builds and runs anywhere)
- **Authentication**: self-contained signed sessions (`jose` JWT in an httpOnly
  cookie) + `bcryptjs`, with a Data Access Layer (`lib/dal.ts`) enforcing RBAC
- **Tailwind CSS v4**

## Roles

`SUPER_ADMIN`, `ADMIN`, `TEACHER`, `STUDENT`, `PARENT`.

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
#   - set DATABASE_URL to your PostgreSQL instance
#   - set AUTH_SECRET (openssl rand -base64 32)

# 3. Create the database schema
npm run db:generate       # generate SQL migrations from db/schema.ts
npm run db:migrate        # apply migrations (or: npm run db:push for quick sync)

# 4. Seed reference data + the first admin
npm run db:seed

# 5. Run the dev server
npm run dev
```

Default admin (created by the seed): `admin@school.edu` / `ChangeMe123!`
**Change this password immediately.**

## Project layout

```
app/
  (auth)/login/        Public login screen
  (dashboard)/         Authenticated area (guarded by lib/dal.ts + proxy.ts)
  actions/auth.ts      Server Actions: login, logout
lib/
  db.ts                Prisma client singleton
  dal.ts               verifySession() / getCurrentUser()
  auth/                session, password, rbac helpers
db/
  schema.ts            Database schema (Drizzle, PostgreSQL)
  migrations/          Generated SQL migrations
  seed.ts              Reference + admin seed
proxy.ts               Optimistic route guard (Next.js 16 "Proxy")
```

## Scripts

| Script            | Purpose                              |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the dev server                 |
| `npm run build`   | Production build                     |
| `npm run db:generate` | Generate SQL migrations (Drizzle)   |
| `npm run db:migrate`  | Apply migrations                    |
| `npm run db:push`     | Push schema directly (no migrations) |
| `npm run db:seed`     | Seed reference data + admin         |
| `npm run db:studio`   | Open Drizzle Studio                |

## Notes

- Locale-specific rules (class levels, term count, grading boundaries) are stored
  as **data**, not code, so the same app serves the Nigerian (JSS/SS) system and
  others.
- Every protected Server Component, Server Action, and Route Handler calls
  `verifySession()`; `proxy.ts` only does an optimistic redirect.

## Implementation notes

- **ORM: Drizzle (not Prisma).** The original plan specified Prisma, but Prisma's
  engine binaries are downloaded from `binaries.prisma.sh` at generate time, which
  is blocked in this build environment. Drizzle uses the pure-JS `postgres`
  driver, needs **no binary downloads**, and deploys to Vercel + Postgres
  identically. The schema lives in `db/schema.ts` and migrations in `db/migrations/`.
- **`cacheComponents` is disabled** in `next.config.ts`. This is an auth-gated app,
  so we rely on standard per-request dynamic rendering (pages that read the session
  cookie render on demand) rather than the new Cache Components model.
- **Auth is self-contained** (`lib/auth/session.ts`): a signed `jose` JWT stored in
  an httpOnly, SameSite cookie. No third-party auth dependency, so it is fully
  compatible with Next.js 16.
