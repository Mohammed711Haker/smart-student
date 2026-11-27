# Smart Student

A university student-services platform with two sides: a **mobile-first student portal** and an **admin dashboard** for university staff. The interface is Arabic-first (RTL), built with Next.js, Clerk for authentication and Supabase (PostgreSQL) for data, with access rules enforced in the database through Row Level Security.

> **Status:** working prototype. It runs against a Supabase project you create yourself and ships with demo data. It is not connected to any real university system.

## What it does

**Student portal**
- Home dashboard, class schedule, exams, grades, attendance and payments
- Announcements, activities and notifications
- Profile with photo upload and password change
- Digital student card with a QR code. Scanning it opens a public verification endpoint that returns only a valid/invalid result, the name and the photo, never grades or payments

**Admin and staff dashboard**
- Students: create, edit, filter and manage status
- Academic structure: faculties, departments, courses, instructors, classrooms and semesters
- Schedules and exams
- Grades: manual entry, publishing to students, and bulk import from Excel
- Attendance and payments
- Announcements and targeted notifications (all, faculty, department, level or a single student)
- Audit log of administrative actions
- University settings

**Roles:** `student`, `student_affairs` and `admin`, each with its own routes and permissions.

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router), React 19, TypeScript (strict) |
| Styling / UI | Tailwind CSS 3, Radix UI primitives, lucide-react, sonner |
| Authentication | Clerk, with a webhook that syncs users |
| Database | Supabase (PostgreSQL), Row Level Security, storage buckets, SQL views |
| Validation / forms | Zod, React Hook Form |
| Utilities | `xlsx` (grade import), `qrcode`, `date-fns` |
| Deployment | Vercel (`vercel.json` included) |

## Project structure

```
src/
  app/            routes: (auth), (student), (student-fullscreen), admin, api
  components/     ui, shared, student, admin
  features/       server actions per domain (grades, payments, exams, ...)
  lib/            supabase clients, clerk helpers, services, validations, utils
  types/          database types and shared types
supabase/
  migrations/     11 SQL migrations (schema, RLS helpers and policies, storage, views)
  seed/           demo data
  combined_setup.sql   all migrations + seed in one file
scripts/          optional helper scripts for applying migrations
```

## Getting started

Full step-by-step instructions (Arabic) are in [`SETUP.md`](./SETUP.md). The short version:

1. Install dependencies

   ```bash
   npm install
   ```

2. Create a free [Supabase](https://supabase.com) project and run `supabase/combined_setup.sql` in the SQL editor.
3. Create a free [Clerk](https://clerk.com) application, add a JWT template named exactly `supabase`, and connect Clerk to Supabase as a third-party auth provider.
4. Copy `.env.example` to `.env.local` and fill in your own keys.
5. Start the app

   ```bash
   npm run dev
   ```

6. Sign in, then open `/api/dev/link-demo-student` once to link your account to the demo student. This route is disabled automatically in production.

## Security notes

- Secrets are read from environment variables only. `.env.example` contains placeholders and `.env*` files are git-ignored.
- The Supabase service-role client is used in only three places (audit-log writes, the Clerk webhook sync and the public card-verification endpoint). It must never be imported into client components.
- Access control relies on Row Level Security policies in `supabase/migrations/008_rls_policies.sql`, not only on UI checks.
- The seed file contains fictional demo records.

## Known limitations

- The database types in `src/types/database.types.ts` are written by hand. Regenerate them against your own project with `npm run db:types` once your Supabase project exists.
- `@supabase/supabase-js` is pinned to `2.49.4`. Newer releases change how types are inferred and do not work with the hand-written types until they are regenerated.
- The type-check passes (`npx tsc --noEmit`). A full production build was not run in the environment where this repository was prepared, because it needs to download Google Fonts (Cairo).
- There are no automated tests yet.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` / `npm start` | Production build and start |
| `npm run lint` | Run ESLint |
| `npm run type-check` | TypeScript check |
| `npm run db:types` | Regenerate Supabase types |
