-- ============================================================
-- Migration 007: RLS helper functions
--
-- Clerk is configured as a "Third-Party Auth" provider in Supabase
-- (Supabase Dashboard > Authentication > Sign In / Up > Add Provider
-- > Clerk). This makes auth.jwt() return the Clerk session token's
-- claims directly, including the custom claims we add via a
-- Clerk JWT template named "supabase":
--   {
--     "role": "{{user.public_metadata.role}}",
--     "university_id": "{{user.public_metadata.university_id}}"
--   }
--
-- auth.jwt() ->> 'sub' is the Clerk user id (matches students.clerk_user_id
-- and instructors.clerk_user_id).
-- ============================================================

-- Current Clerk user id from the verified JWT.
create or replace function auth_clerk_user_id()
returns text
language sql
stable
as $$
  select nullif(auth.jwt() ->> 'sub', '')
$$;

-- Current role, read directly from the JWT custom claim (fast path,
-- avoids a table lookup on every RLS check). Falls back to looking up
-- the students table if the claim is missing, for safety during
-- the rollout period.
create or replace function auth_role()
returns app_role
language sql
stable
as $$
  select coalesce(
    nullif(auth.jwt() -> 'public_metadata' ->> 'role', '')::app_role,
    (select role from students where clerk_user_id = auth_clerk_user_id() limit 1)
  )
$$;

-- The students.id row matching the current Clerk user, if any.
create or replace function auth_student_id()
returns uuid
language sql
stable
as $$
  select id from students where clerk_user_id = auth_clerk_user_id() limit 1
$$;

-- The university_id the current user belongs to (for tenant scoping).
create or replace function auth_university_id()
returns uuid
language sql
stable
as $$
  select coalesce(
    nullif(auth.jwt() -> 'public_metadata' ->> 'university_id', '')::uuid,
    (select university_id from students where clerk_user_id = auth_clerk_user_id() limit 1)
  )
$$;

create or replace function auth_is_staff()
returns boolean
language sql
stable
as $$
  select auth_role() in ('student_affairs', 'admin')
$$;

create or replace function auth_is_admin()
returns boolean
language sql
stable
as $$
  select auth_role() = 'admin'
$$;

comment on function auth_role() is 'Reads role from the Clerk JWT public_metadata claim, set via Clerk JWT template "supabase". Falls back to a students table lookup.';
