-- ============================================================
-- Migration 002: People — students, instructors
-- ============================================================

-- ----------------------------------------------------------------
-- students
-- clerk_user_id links this row to the authenticated Clerk identity.
-- student_number is a display/business identifier, NOT the primary key.
-- ----------------------------------------------------------------
create table students (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text unique,

  university_id uuid not null references universities(id) on delete restrict,
  faculty_id uuid not null references faculties(id) on delete restrict,
  department_id uuid not null references departments(id) on delete restrict,
  academic_level_id uuid not null references academic_levels(id) on delete restrict,

  student_number text not null,
  full_name text not null,
  full_name_en text,
  national_id text,
  email text not null,
  phone text,

  birth_date date,
  gender text check (gender in ('male', 'female')),
  address text,

  profile_image_url text,

  status student_status not null default 'active',
  gpa numeric(3,2) default 0.00 check (gpa >= 0 and gpa <= 4.00),
  total_credits_earned int not null default 0,
  enrollment_year int not null,

  role app_role not null default 'student',

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  unique (university_id, student_number)
);

create index idx_students_clerk_user on students(clerk_user_id);
create index idx_students_university on students(university_id);
create index idx_students_faculty on students(faculty_id);
create index idx_students_department on students(department_id);
create index idx_students_level on students(academic_level_id);
create index idx_students_status on students(status);
create index idx_students_search on students using gin (
  to_tsvector('simple', coalesce(full_name, '') || ' ' || coalesce(student_number, '') || ' ' || coalesce(email, ''))
);

create trigger trg_students_updated_at before update on students
  for each row execute function set_updated_at();

comment on column students.clerk_user_id is 'Links this record to the Clerk-authenticated identity. Null until the student first signs in / is invited.';
comment on column students.student_number is 'Business-facing student ID (NIM). Not used as primary key.';
comment on column students.role is 'Mirrors the role stored in Clerk publicMetadata.role; kept in sync via webhook for use in SQL-level RLS checks.';

-- ----------------------------------------------------------------
-- instructors
-- Also linkable to Clerk in the future if instructor portals are built.
-- ----------------------------------------------------------------
create table instructors (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text unique,

  university_id uuid not null references universities(id) on delete restrict,
  faculty_id uuid references faculties(id) on delete set null,
  department_id uuid references departments(id) on delete set null,

  employee_number text,
  full_name text not null,
  full_name_en text,
  email text not null,
  phone text,
  title text,
  profile_image_url text,
  is_active boolean not null default true,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  unique (university_id, email)
);

create index idx_instructors_university on instructors(university_id);
create index idx_instructors_department on instructors(department_id);

create trigger trg_instructors_updated_at before update on instructors
  for each row execute function set_updated_at();
