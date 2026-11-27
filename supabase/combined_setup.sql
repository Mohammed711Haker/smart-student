-- ============================================================
-- Migration 001: Extensions, Enums, Core Reference Tables
-- ============================================================

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------
-- ENUM TYPES
-- ----------------------------------------------------------------

create type app_role as enum ('student', 'student_affairs', 'admin');

create type student_status as enum ('active', 'suspended', 'graduated', 'withdrawn', 'on_leave');

create type semester_term as enum ('first', 'second', 'summer');

create type day_of_week as enum ('sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday');

create type exam_type as enum ('midterm', 'final', 'quiz', 'practical');

create type grade_letter as enum ('A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'F', 'I', 'W');

create type attendance_status as enum ('present', 'absent', 'late', 'excused');

create type payment_status as enum ('paid', 'pending', 'overdue', 'cancelled', 'refunded');

create type notification_audience as enum ('all', 'faculty', 'department', 'level', 'student');

create type announcement_status as enum ('draft', 'published', 'archived');

-- ----------------------------------------------------------------
-- universities
-- Root tenant table. Every other table is scoped under a university
-- to support multi-university expansion in the future.
-- ----------------------------------------------------------------
create table universities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  name_en text,
  slug text not null unique,
  logo_url text,
  primary_color text default '#1a4731',
  address text,
  phone text,
  email text,
  website text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table universities is 'Tenant root. Supports multi-university scaling.';

-- ----------------------------------------------------------------
-- faculties
-- ----------------------------------------------------------------
create table faculties (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null references universities(id) on delete cascade,
  name text not null,
  name_en text,
  code text not null,
  dean_name text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (university_id, code)
);

create index idx_faculties_university on faculties(university_id);

-- ----------------------------------------------------------------
-- departments
-- ----------------------------------------------------------------
create table departments (
  id uuid primary key default gen_random_uuid(),
  faculty_id uuid not null references faculties(id) on delete cascade,
  name text not null,
  name_en text,
  code text not null,
  head_name text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (faculty_id, code)
);

create index idx_departments_faculty on departments(faculty_id);

-- ----------------------------------------------------------------
-- academic_levels
-- e.g. Level 1 .. Level 5, used to scope students/notifications
-- ----------------------------------------------------------------
create table academic_levels (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null references universities(id) on delete cascade,
  name text not null,
  name_en text,
  level_order smallint not null,
  created_at timestamptz not null default now(),
  unique (university_id, level_order)
);

create index idx_academic_levels_university on academic_levels(university_id);

-- ----------------------------------------------------------------
-- semesters
-- ----------------------------------------------------------------
create table semesters (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null references universities(id) on delete cascade,
  name text not null,
  term semester_term not null,
  academic_year text not null,
  start_date date not null,
  end_date date not null,
  is_current boolean not null default false,
  created_at timestamptz not null default now(),
  unique (university_id, term, academic_year)
);

create index idx_semesters_university on semesters(university_id);
create index idx_semesters_current on semesters(university_id, is_current) where is_current = true;

-- ----------------------------------------------------------------
-- roles
-- Static lookup table describing the three app roles and their
-- human-readable metadata. Authorization itself is driven by
-- students.role / Clerk's publicMetadata.role, not by FK to this
-- table — this table exists for admin UI display and future
-- granular-permission expansion.
-- ----------------------------------------------------------------
create table roles (
  id uuid primary key default gen_random_uuid(),
  key app_role not null unique,
  name_ar text not null,
  name_en text not null,
  description_ar text,
  created_at timestamptz not null default now()
);

insert into roles (key, name_ar, name_en, description_ar) values
  ('student', 'طالب', 'Student', 'صلاحيات الاطلاع على البيانات الشخصية فقط'),
  ('student_affairs', 'شؤون الطلاب', 'Student Affairs', 'إدارة البيانات الأكاديمية بدون صلاحيات النظام'),
  ('admin', 'مدير النظام', 'Admin', 'صلاحية كاملة على النظام');

-- ----------------------------------------------------------------
-- updated_at trigger helper (reused by every table below)
-- ----------------------------------------------------------------
create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_universities_updated_at before update on universities
  for each row execute function set_updated_at();
create trigger trg_faculties_updated_at before update on faculties
  for each row execute function set_updated_at();
create trigger trg_departments_updated_at before update on departments
  for each row execute function set_updated_at();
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
-- ============================================================
-- Migration 003: Academic structure — courses, classrooms, schedules
-- ============================================================

-- ----------------------------------------------------------------
-- courses
-- ----------------------------------------------------------------
create table courses (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null references universities(id) on delete cascade,
  department_id uuid not null references departments(id) on delete restrict,

  code text not null,
  name text not null,
  name_en text,
  description text,
  credit_hours smallint not null check (credit_hours > 0),
  academic_level_id uuid references academic_levels(id) on delete set null,

  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  unique (university_id, code)
);

create index idx_courses_department on courses(department_id);
create index idx_courses_level on courses(academic_level_id);

create trigger trg_courses_updated_at before update on courses
  for each row execute function set_updated_at();

-- ----------------------------------------------------------------
-- classrooms
-- ----------------------------------------------------------------
create table classrooms (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null references universities(id) on delete cascade,
  building text not null,
  room_number text not null,
  capacity int,
  has_projector boolean not null default false,
  created_at timestamptz not null default now(),

  unique (university_id, building, room_number)
);

create index idx_classrooms_university on classrooms(university_id);

-- ----------------------------------------------------------------
-- schedules
-- One row = one recurring class session (course + instructor + room
-- + day + time), scoped to a semester.
-- ----------------------------------------------------------------
create table schedules (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null references universities(id) on delete cascade,
  semester_id uuid not null references semesters(id) on delete cascade,
  course_id uuid not null references courses(id) on delete cascade,
  instructor_id uuid references instructors(id) on delete set null,
  classroom_id uuid references classrooms(id) on delete set null,
  academic_level_id uuid not null references academic_levels(id) on delete cascade,
  department_id uuid not null references departments(id) on delete cascade,

  day_of_week day_of_week not null,
  start_time time not null,
  end_time time not null,
  session_type text not null default 'lecture' check (session_type in ('lecture', 'lab', 'tutorial')),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint chk_schedule_time check (end_time > start_time)
);

create index idx_schedules_semester on schedules(semester_id);
create index idx_schedules_course on schedules(course_id);
create index idx_schedules_level_dept on schedules(academic_level_id, department_id);
create index idx_schedules_instructor on schedules(instructor_id);

create trigger trg_schedules_updated_at before update on schedules
  for each row execute function set_updated_at();
-- ============================================================
-- Migration 004: Academic records — exams, grades, attendance
-- ============================================================

-- ----------------------------------------------------------------
-- exams
-- ----------------------------------------------------------------
create table exams (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null references universities(id) on delete cascade,
  semester_id uuid not null references semesters(id) on delete cascade,
  course_id uuid not null references courses(id) on delete cascade,
  classroom_id uuid references classrooms(id) on delete set null,

  exam_type exam_type not null default 'final',
  exam_date date not null,
  start_time time not null,
  end_time time not null,
  max_score numeric(5,2) not null default 100,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint chk_exam_time check (end_time > start_time)
);

create index idx_exams_semester on exams(semester_id);
create index idx_exams_course on exams(course_id);
create index idx_exams_date on exams(exam_date);

create trigger trg_exams_updated_at before update on exams
  for each row execute function set_updated_at();

-- ----------------------------------------------------------------
-- grades
-- One row per student per course per semester.
-- ----------------------------------------------------------------
create table grades (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null references universities(id) on delete cascade,
  student_id uuid not null references students(id) on delete cascade,
  course_id uuid not null references courses(id) on delete cascade,
  semester_id uuid not null references semesters(id) on delete cascade,

  coursework_score numeric(5,2),
  final_exam_score numeric(5,2),
  total_score numeric(5,2),
  letter_grade grade_letter,
  grade_points numeric(3,2),

  is_published boolean not null default false,
  entered_by uuid references instructors(id) on delete set null,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  unique (student_id, course_id, semester_id)
);

create index idx_grades_student on grades(student_id);
create index idx_grades_course on grades(course_id);
create index idx_grades_semester on grades(semester_id);
create index idx_grades_published on grades(student_id, is_published);

create trigger trg_grades_updated_at before update on grades
  for each row execute function set_updated_at();

comment on column grades.entered_by is 'Instructor or staff member who last entered/edited this grade — used for audit trail.';

-- ----------------------------------------------------------------
-- attendance
-- One row per student per schedule session per date.
-- ----------------------------------------------------------------
create table attendance (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null references universities(id) on delete cascade,
  student_id uuid not null references students(id) on delete cascade,
  schedule_id uuid not null references schedules(id) on delete cascade,
  course_id uuid not null references courses(id) on delete cascade,
  semester_id uuid not null references semesters(id) on delete cascade,

  session_date date not null,
  status attendance_status not null default 'present',
  recorded_by uuid references instructors(id) on delete set null,
  notes text,

  created_at timestamptz not null default now(),

  unique (student_id, schedule_id, session_date)
);

create index idx_attendance_student on attendance(student_id);
create index idx_attendance_course on attendance(student_id, course_id);
create index idx_attendance_date on attendance(session_date);
-- ============================================================
-- Migration 005: Payments, announcements, activities, notifications
-- ============================================================

-- ----------------------------------------------------------------
-- payments
-- ----------------------------------------------------------------
create table payments (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null references universities(id) on delete cascade,
  student_id uuid not null references students(id) on delete cascade,
  semester_id uuid references semesters(id) on delete set null,

  description text not null,
  amount numeric(12,2) not null check (amount >= 0),
  currency text not null default 'YER',
  due_date date,
  paid_date date,
  status payment_status not null default 'pending',
  payment_method text,
  reference_number text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_payments_student on payments(student_id);
create index idx_payments_status on payments(student_id, status);
create index idx_payments_semester on payments(semester_id);

create trigger trg_payments_updated_at before update on payments
  for each row execute function set_updated_at();

-- ----------------------------------------------------------------
-- announcements
-- General announcements shown to students (distinct from targeted
-- notifications). Supports the home-page banner + an announcements list.
-- ----------------------------------------------------------------
create table announcements (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null references universities(id) on delete cascade,

  title text not null,
  body text not null,
  cover_image_url text,
  status announcement_status not null default 'published',
  is_pinned boolean not null default false,

  published_at timestamptz,
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_announcements_university on announcements(university_id, status);
create index idx_announcements_pinned on announcements(university_id, is_pinned) where is_pinned = true;

create trigger trg_announcements_updated_at before update on announcements
  for each row execute function set_updated_at();

-- ----------------------------------------------------------------
-- activities
-- Campus events / workshops / competitions.
-- ----------------------------------------------------------------
create table activities (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null references universities(id) on delete cascade,

  title text not null,
  description text,
  category text not null default 'event' check (category in ('event', 'workshop', 'competition', 'seminar')),
  cover_image_url text,
  location text,

  start_date date not null,
  end_date date,
  start_time time,

  is_published boolean not null default true,
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_activities_university on activities(university_id, is_published);
create index idx_activities_date on activities(start_date);

create trigger trg_activities_updated_at before update on activities
  for each row execute function set_updated_at();

-- ----------------------------------------------------------------
-- notifications
-- Targeted notifications. audience + the matching scope id
-- determine which students see it (see RLS / query logic).
-- ----------------------------------------------------------------
create table notifications (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null references universities(id) on delete cascade,

  title text not null,
  body text not null,

  audience notification_audience not null default 'all',
  faculty_id uuid references faculties(id) on delete cascade,
  department_id uuid references departments(id) on delete cascade,
  academic_level_id uuid references academic_levels(id) on delete cascade,
  student_id uuid references students(id) on delete cascade,

  sent_by text,
  sent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),

  constraint chk_notification_scope check (
    (audience = 'all') or
    (audience = 'faculty' and faculty_id is not null) or
    (audience = 'department' and department_id is not null) or
    (audience = 'level' and academic_level_id is not null) or
    (audience = 'student' and student_id is not null)
  )
);

create index idx_notifications_university on notifications(university_id);
create index idx_notifications_faculty on notifications(faculty_id) where faculty_id is not null;
create index idx_notifications_department on notifications(department_id) where department_id is not null;
create index idx_notifications_level on notifications(academic_level_id) where academic_level_id is not null;
create index idx_notifications_student on notifications(student_id) where student_id is not null;

-- ----------------------------------------------------------------
-- notification_reads
-- Tracks per-student read state for targeted notifications so the
-- bell badge / unread count can be computed accurately.
-- ----------------------------------------------------------------
create table notification_reads (
  id uuid primary key default gen_random_uuid(),
  notification_id uuid not null references notifications(id) on delete cascade,
  student_id uuid not null references students(id) on delete cascade,
  read_at timestamptz not null default now(),
  unique (notification_id, student_id)
);

create index idx_notification_reads_student on notification_reads(student_id);
-- ============================================================
-- Migration 006: Audit logs
-- ============================================================

create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  university_id uuid references universities(id) on delete set null,

  actor_clerk_user_id text,
  actor_name text,
  actor_role app_role,

  action text not null,
  entity_type text not null,
  entity_id uuid,

  before_data jsonb,
  after_data jsonb,

  ip_address text,
  created_at timestamptz not null default now()
);

create index idx_audit_logs_university on audit_logs(university_id, created_at desc);
create index idx_audit_logs_entity on audit_logs(entity_type, entity_id);
create index idx_audit_logs_actor on audit_logs(actor_clerk_user_id);

comment on table audit_logs is 'Append-only trail of administrative actions (create/update/delete) across the system. Written exclusively by server actions using the service role.';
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
-- ============================================================
-- Migration 008: Row Level Security policies
--
-- Principles applied across every table:
--   - students         -> can only read/update their OWN row and
--                          their OWN related records.
--   - student_affairs  -> can read/create/update academic data,
--                          cannot delete, cannot touch settings-only
--                          tables (universities, roles, audit_logs).
--   - admin            -> full access to everything.
--   - All write paths from the app additionally go through server
--     actions that re-validate input with Zod before hitting the
--     database, so RLS is the last line of defense, not the only one.
-- ============================================================

-- ----------------------------------------------------------------
-- universities / faculties / departments / academic_levels / semesters
-- Reference data: every authenticated user can read; only admins write.
-- ----------------------------------------------------------------
alter table universities enable row level security;
alter table faculties enable row level security;
alter table departments enable row level security;
alter table academic_levels enable row level security;
alter table semesters enable row level security;
alter table roles enable row level security;

create policy "reference_data_select_authenticated" on universities
  for select using (auth.role() = 'authenticated');
create policy "reference_data_admin_write" on universities
  for all using (auth_is_admin()) with check (auth_is_admin());

create policy "faculties_select_authenticated" on faculties
  for select using (auth.role() = 'authenticated');
create policy "faculties_admin_write" on faculties
  for all using (auth_is_admin()) with check (auth_is_admin());

create policy "departments_select_authenticated" on departments
  for select using (auth.role() = 'authenticated');
create policy "departments_admin_write" on departments
  for all using (auth_is_admin()) with check (auth_is_admin());

create policy "academic_levels_select_authenticated" on academic_levels
  for select using (auth.role() = 'authenticated');
create policy "academic_levels_admin_write" on academic_levels
  for all using (auth_is_admin()) with check (auth_is_admin());

create policy "semesters_select_authenticated" on semesters
  for select using (auth.role() = 'authenticated');
create policy "semesters_admin_write" on semesters
  for all using (auth_is_admin()) with check (auth_is_admin());

create policy "roles_select_authenticated" on roles
  for select using (auth.role() = 'authenticated');
create policy "roles_admin_write" on roles
  for all using (auth_is_admin()) with check (auth_is_admin());

-- ----------------------------------------------------------------
-- students
-- ----------------------------------------------------------------
alter table students enable row level security;

create policy "students_select_own" on students
  for select using (clerk_user_id = auth_clerk_user_id());

create policy "students_select_staff" on students
  for select using (auth_is_staff());

create policy "students_update_own_limited" on students
  for update using (clerk_user_id = auth_clerk_user_id())
  with check (clerk_user_id = auth_clerk_user_id());
  -- Note: column-level restriction (students may only change profile_image_url,
  -- phone, address) is enforced in the server action layer, since Postgres RLS
  -- cannot restrict to a subset of columns on its own without a trigger.
  -- See: src/features/students/actions.ts -> updateOwnProfile()

create policy "students_insert_staff" on students
  for insert with check (auth_is_staff());

create policy "students_update_staff" on students
  for update using (auth_is_staff()) with check (auth_is_staff());

create policy "students_delete_admin_only" on students
  for delete using (auth_is_admin());

-- ----------------------------------------------------------------
-- instructors — staff manage, everyone authenticated can read
-- (needed to display instructor names on schedules)
-- ----------------------------------------------------------------
alter table instructors enable row level security;

create policy "instructors_select_authenticated" on instructors
  for select using (auth.role() = 'authenticated');
create policy "instructors_write_staff" on instructors
  for insert with check (auth_is_staff());
create policy "instructors_update_staff" on instructors
  for update using (auth_is_staff()) with check (auth_is_staff());
create policy "instructors_delete_admin" on instructors
  for delete using (auth_is_admin());

-- ----------------------------------------------------------------
-- courses / classrooms — read by all authenticated, write by staff
-- ----------------------------------------------------------------
alter table courses enable row level security;
alter table classrooms enable row level security;

create policy "courses_select_authenticated" on courses
  for select using (auth.role() = 'authenticated');
create policy "courses_write_staff" on courses
  for insert with check (auth_is_staff());
create policy "courses_update_staff" on courses
  for update using (auth_is_staff()) with check (auth_is_staff());
create policy "courses_delete_admin" on courses
  for delete using (auth_is_admin());

create policy "classrooms_select_authenticated" on classrooms
  for select using (auth.role() = 'authenticated');
create policy "classrooms_write_staff" on classrooms
  for all using (auth_is_staff()) with check (auth_is_staff());

-- ----------------------------------------------------------------
-- schedules — students see only their own level+department; staff full read
-- ----------------------------------------------------------------
alter table schedules enable row level security;

create policy "schedules_select_own_scope" on schedules
  for select using (
    academic_level_id = (select academic_level_id from students where id = auth_student_id())
    and department_id = (select department_id from students where id = auth_student_id())
  );

create policy "schedules_select_staff" on schedules
  for select using (auth_is_staff());

create policy "schedules_write_staff" on schedules
  for insert with check (auth_is_staff());
create policy "schedules_update_staff" on schedules
  for update using (auth_is_staff()) with check (auth_is_staff());
create policy "schedules_delete_admin" on schedules
  for delete using (auth_is_admin());

-- ----------------------------------------------------------------
-- exams — same scoping pattern as schedules
-- ----------------------------------------------------------------
alter table exams enable row level security;

create policy "exams_select_own_scope" on exams
  for select using (
    course_id in (
      select course_id from schedules
      where academic_level_id = (select academic_level_id from students where id = auth_student_id())
        and department_id = (select department_id from students where id = auth_student_id())
    )
  );

create policy "exams_select_staff" on exams
  for select using (auth_is_staff());
create policy "exams_write_staff" on exams
  for insert with check (auth_is_staff());
create policy "exams_update_staff" on exams
  for update using (auth_is_staff()) with check (auth_is_staff());
create policy "exams_delete_admin" on exams
  for delete using (auth_is_admin());

-- ----------------------------------------------------------------
-- grades — students see only their OWN published grades
-- ----------------------------------------------------------------
alter table grades enable row level security;

create policy "grades_select_own_published" on grades
  for select using (
    student_id = auth_student_id() and is_published = true
  );

create policy "grades_select_staff" on grades
  for select using (auth_is_staff());

create policy "grades_write_staff" on grades
  for insert with check (auth_is_staff());
create policy "grades_update_staff" on grades
  for update using (auth_is_staff()) with check (auth_is_staff());
create policy "grades_delete_admin" on grades
  for delete using (auth_is_admin());

-- ----------------------------------------------------------------
-- attendance — students see only their own
-- ----------------------------------------------------------------
alter table attendance enable row level security;

create policy "attendance_select_own" on attendance
  for select using (student_id = auth_student_id());

create policy "attendance_select_staff" on attendance
  for select using (auth_is_staff());
create policy "attendance_write_staff" on attendance
  for insert with check (auth_is_staff());
create policy "attendance_update_staff" on attendance
  for update using (auth_is_staff()) with check (auth_is_staff());
create policy "attendance_delete_admin" on attendance
  for delete using (auth_is_admin());

-- ----------------------------------------------------------------
-- payments — students see only their own (read-only for students)
-- ----------------------------------------------------------------
alter table payments enable row level security;

create policy "payments_select_own" on payments
  for select using (student_id = auth_student_id());

create policy "payments_select_staff" on payments
  for select using (auth_is_staff());
create policy "payments_write_staff" on payments
  for insert with check (auth_is_staff());
create policy "payments_update_staff" on payments
  for update using (auth_is_staff()) with check (auth_is_staff());
create policy "payments_delete_admin" on payments
  for delete using (auth_is_admin());

-- ----------------------------------------------------------------
-- announcements — published ones readable by all authenticated users
-- ----------------------------------------------------------------
alter table announcements enable row level security;

create policy "announcements_select_published" on announcements
  for select using (status = 'published' or auth_is_staff());

create policy "announcements_write_staff" on announcements
  for insert with check (auth_is_staff());
create policy "announcements_update_staff" on announcements
  for update using (auth_is_staff()) with check (auth_is_staff());
create policy "announcements_delete_admin" on announcements
  for delete using (auth_is_admin());

-- ----------------------------------------------------------------
-- activities — published ones readable by all authenticated users
-- ----------------------------------------------------------------
alter table activities enable row level security;

create policy "activities_select_published" on activities
  for select using (is_published = true or auth_is_staff());

create policy "activities_write_staff" on activities
  for insert with check (auth_is_staff());
create policy "activities_update_staff" on activities
  for update using (auth_is_staff()) with check (auth_is_staff());
create policy "activities_delete_admin" on activities
  for delete using (auth_is_admin());

-- ----------------------------------------------------------------
-- notifications — students see notifications scoped to them
-- ----------------------------------------------------------------
alter table notifications enable row level security;

create policy "notifications_select_scoped" on notifications
  for select using (
    audience = 'all'
    or (audience = 'student' and student_id = auth_student_id())
    or (audience = 'level' and academic_level_id = (select academic_level_id from students where id = auth_student_id()))
    or (audience = 'department' and department_id = (select department_id from students where id = auth_student_id()))
    or (audience = 'faculty' and faculty_id = (select faculty_id from students where id = auth_student_id()))
  );

create policy "notifications_select_staff" on notifications
  for select using (auth_is_staff());
create policy "notifications_write_staff" on notifications
  for insert with check (auth_is_staff());
create policy "notifications_delete_admin" on notifications
  for delete using (auth_is_admin());

-- ----------------------------------------------------------------
-- notification_reads — a student manages only their own read receipts
-- ----------------------------------------------------------------
alter table notification_reads enable row level security;

create policy "notification_reads_own" on notification_reads
  for all using (student_id = auth_student_id())
  with check (student_id = auth_student_id());

create policy "notification_reads_select_staff" on notification_reads
  for select using (auth_is_staff());

-- ----------------------------------------------------------------
-- audit_logs — admins only, no client-side writes
-- (inserts happen exclusively via the service-role server action)
-- ----------------------------------------------------------------
alter table audit_logs enable row level security;

create policy "audit_logs_select_admin" on audit_logs
  for select using (auth_is_admin());

-- Deliberately NO insert/update/delete policy for the authenticated
-- role: audit log writes go through the service-role Supabase client
-- in src/lib/supabase/admin.ts, which bypasses RLS entirely.
-- ============================================================
-- Migration 009: Storage buckets
-- ============================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('profile-images', 'profile-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('announcements', 'announcements', true, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('activities', 'activities', true, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('university-assets', 'university-assets', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'])
on conflict (id) do nothing;

-- ----------------------------------------------------------------
-- profile-images
-- Convention: files are stored at {student_id}/{filename}.
-- A student may upload/replace only inside their own folder.
-- ----------------------------------------------------------------
create policy "profile_images_public_read" on storage.objects
  for select using (bucket_id = 'profile-images');

create policy "profile_images_own_folder_write" on storage.objects
  for insert with check (
    bucket_id = 'profile-images'
    and (storage.foldername(name))[1] = auth_student_id()::text
  );

create policy "profile_images_own_folder_update" on storage.objects
  for update using (
    bucket_id = 'profile-images'
    and (storage.foldername(name))[1] = auth_student_id()::text
  );

create policy "profile_images_staff_write" on storage.objects
  for insert with check (bucket_id = 'profile-images' and auth_is_staff());

create policy "profile_images_staff_manage" on storage.objects
  for update using (bucket_id = 'profile-images' and auth_is_staff());

create policy "profile_images_staff_delete" on storage.objects
  for delete using (bucket_id = 'profile-images' and auth_is_staff());

-- ----------------------------------------------------------------
-- announcements / activities — public read, staff write
-- ----------------------------------------------------------------
create policy "announcements_bucket_public_read" on storage.objects
  for select using (bucket_id = 'announcements');
create policy "announcements_bucket_staff_write" on storage.objects
  for insert with check (bucket_id = 'announcements' and auth_is_staff());
create policy "announcements_bucket_staff_update" on storage.objects
  for update using (bucket_id = 'announcements' and auth_is_staff());
create policy "announcements_bucket_staff_delete" on storage.objects
  for delete using (bucket_id = 'announcements' and auth_is_staff());

create policy "activities_bucket_public_read" on storage.objects
  for select using (bucket_id = 'activities');
create policy "activities_bucket_staff_write" on storage.objects
  for insert with check (bucket_id = 'activities' and auth_is_staff());
create policy "activities_bucket_staff_update" on storage.objects
  for update using (bucket_id = 'activities' and auth_is_staff());
create policy "activities_bucket_staff_delete" on storage.objects
  for delete using (bucket_id = 'activities' and auth_is_staff());

-- ----------------------------------------------------------------
-- university-assets — public read, admin-only write (logos, branding)
-- ----------------------------------------------------------------
create policy "university_assets_public_read" on storage.objects
  for select using (bucket_id = 'university-assets');
create policy "university_assets_admin_write" on storage.objects
  for insert with check (bucket_id = 'university-assets' and auth_is_admin());
create policy "university_assets_admin_update" on storage.objects
  for update using (bucket_id = 'university-assets' and auth_is_admin());
create policy "university_assets_admin_delete" on storage.objects
  for delete using (bucket_id = 'university-assets' and auth_is_admin());
-- ============================================================
-- Migration 010: Views
-- ============================================================

-- Per-student attendance percentage, used on the Attendance page.
create or replace view student_attendance_summary as
select
  student_id,
  course_id,
  count(*) filter (where status in ('present', 'late')) as attended_sessions,
  count(*) as total_sessions,
  round(
    100.0 * count(*) filter (where status in ('present', 'late')) / nullif(count(*), 0),
    1
  ) as attendance_percentage
from attendance
group by student_id, course_id;

-- Admin dashboard: per-university headline counts.
create or replace view admin_dashboard_stats as
select
  u.id as university_id,
  u.name as university_name,
  (select count(*) from students s where s.university_id = u.id and s.status = 'active') as active_students,
  (select count(*) from instructors i where i.university_id = u.id and i.is_active = true) as active_instructors,
  (select count(*) from courses c where c.university_id = u.id and c.is_active = true) as active_courses,
  (select count(*) from payments p join students s2 on s2.id = p.student_id where s2.university_id = u.id and p.status = 'overdue') as overdue_payments
from universities u;

comment on view student_attendance_summary is 'Aggregated attendance percentage per student per course. Inherits RLS from underlying attendance table.';
comment on view admin_dashboard_stats is 'Headline counts for the admin dashboard landing page.';
-- ============================================================
-- Seed data for local development
-- Matches the names/numbers already shown in the approved prototype
-- (student: Demo Student, 2024000001, IT dept).
-- Run with: supabase db reset  (applies migrations then this seed)
-- ============================================================

do $$
declare
  v_university_id uuid;
  v_faculty_id uuid;
  v_department_id uuid;
  v_level_1 uuid;
  v_level_4 uuid;
  v_semester_id uuid;
  v_student_id uuid;
  v_instructor_1 uuid;
  v_instructor_2 uuid;
  v_instructor_3 uuid;
  v_course_web uuid;
  v_course_db uuid;
  v_course_mobile uuid;
  v_course_se uuid;
  v_course_islam uuid;
  v_classroom_1 uuid;
  v_classroom_2 uuid;
  v_schedule_web uuid;
begin

  -- university
  insert into universities (name, name_en, slug, primary_color, email, is_active)
  values ('جامعة صنعاء للعلوم والتكنولوجيا', 'Sanaa University of Science & Technology', 'sanaa-university', '#1a4731', 'info@sust.edu.ye', true)
  returning id into v_university_id;

  -- faculty
  insert into faculties (university_id, name, name_en, code, dean_name)
  values (v_university_id, 'كلية علوم الحاسوب', 'Faculty of Computer Science', 'CS', 'أ.د. خالد ناصر الشيباني')
  returning id into v_faculty_id;

  -- department
  insert into departments (faculty_id, name, name_en, code, head_name)
  values (v_faculty_id, 'تقنية المعلومات', 'Information Technology', 'IT', 'د. سامي عبدالله الحمادي')
  returning id into v_department_id;

  -- academic levels 1..5
  insert into academic_levels (university_id, name, name_en, level_order) values
    (v_university_id, 'المستوى الأول', 'Level 1', 1),
    (v_university_id, 'المستوى الثاني', 'Level 2', 2),
    (v_university_id, 'المستوى الثالث', 'Level 3', 3),
    (v_university_id, 'المستوى الرابع', 'Level 4', 4),
    (v_university_id, 'المستوى الخامس', 'Level 5', 5);

  select id into v_level_1 from academic_levels where university_id = v_university_id and level_order = 1;
  select id into v_level_4 from academic_levels where university_id = v_university_id and level_order = 4;

  -- current semester
  insert into semesters (university_id, name, term, academic_year, start_date, end_date, is_current)
  values (v_university_id, 'الفصل الثاني 2024/2025', 'second', '2024-2025', '2025-02-01', '2025-06-30', true)
  returning id into v_semester_id;

  -- instructors
  insert into instructors (university_id, faculty_id, department_id, employee_number, full_name, full_name_en, email, title, is_active)
  values
    (v_university_id, v_faculty_id, v_department_id, 'EMP-1001', 'د. يحيى محمد السالمي', 'Dr. Yahya Mohammed Al-Salami', 'y.alsalami@sust.edu.ye', 'أستاذ مساعد', true)
    returning id into v_instructor_1;

  insert into instructors (university_id, faculty_id, department_id, employee_number, full_name, full_name_en, email, title, is_active)
  values
    (v_university_id, v_faculty_id, v_department_id, 'EMP-1002', 'د. عماد حسن الشرجبي', 'Dr. Emad Hassan Al-Sharjabi', 'e.alsharjabi@sust.edu.ye', 'أستاذ مشارك', true)
    returning id into v_instructor_2;

  insert into instructors (university_id, faculty_id, department_id, employee_number, full_name, full_name_en, email, title, is_active)
  values
    (v_university_id, v_faculty_id, v_department_id, 'EMP-1003', 'أ.د. أحمد محمد العواضي', 'Prof. Ahmed Mohammed Al-Awadi', 'a.alawadi@sust.edu.ye', 'أستاذ دكتور', true)
    returning id into v_instructor_3;

  -- courses
  insert into courses (university_id, department_id, code, name, name_en, credit_hours, academic_level_id) values
    (v_university_id, v_department_id, 'IT-401', 'برمجة الويب بالأطر البرمجية', 'Web Programming with Frameworks', 3, v_level_4) returning id into v_course_web;
  insert into courses (university_id, department_id, code, name, name_en, credit_hours, academic_level_id) values
    (v_university_id, v_department_id, 'IT-402', 'قواعد البيانات المتقدمة', 'Advanced Databases', 3, v_level_4) returning id into v_course_db;
  insert into courses (university_id, department_id, code, name, name_en, credit_hours, academic_level_id) values
    (v_university_id, v_department_id, 'IT-403', 'برمجة تطبيقات الجوال', 'Mobile App Programming', 3, v_level_4) returning id into v_course_mobile;
  insert into courses (university_id, department_id, code, name, name_en, credit_hours, academic_level_id) values
    (v_university_id, v_department_id, 'IT-404', 'هندسة البرمجيات', 'Software Engineering', 2, v_level_4) returning id into v_course_se;
  insert into courses (university_id, department_id, code, name, name_en, credit_hours, academic_level_id) values
    (v_university_id, v_department_id, 'GEN-201', 'الإسلام والحضارة', 'Islam and Civilization', 2, v_level_4) returning id into v_course_islam;

  -- classrooms
  insert into classrooms (university_id, building, room_number, capacity, has_projector)
  values (v_university_id, 'ك3-ب', '307', 40, true) returning id into v_classroom_1;
  insert into classrooms (university_id, building, room_number, capacity, has_projector)
  values (v_university_id, 'ك3-ب', '302', 35, true) returning id into v_classroom_2;

  -- demo student — matches the existing approved UI prototype
  insert into students (
    university_id, faculty_id, department_id, academic_level_id,
    student_number, full_name, full_name_en, email,
    status, gpa, total_credits_earned, enrollment_year, role
  ) values (
    v_university_id, v_faculty_id, v_department_id, v_level_4,
    '2024000001', 'طالب تجريبي', 'Demo Student', 'demo.student@student.sust.edu.ye',
    'active', 3.15, 58, 2021, 'student'
  ) returning id into v_student_id;

  -- a second demo student for admin list views
  insert into students (
    university_id, faculty_id, department_id, academic_level_id,
    student_number, full_name, full_name_en, email,
    status, gpa, total_credits_earned, enrollment_year, role
  ) values (
    v_university_id, v_faculty_id, v_department_id, v_level_1,
    '2025010012', 'سارة أحمد ناصر القباطي', 'Sarah Ahmed Nasser Al-Qubati', 's.alqubati@student.sust.edu.ye',
    'active', 3.62, 15, 2025, 'student'
  );

  -- schedules (Sunday + Monday sessions for the web course, etc.)
  insert into schedules (university_id, semester_id, course_id, instructor_id, classroom_id, academic_level_id, department_id, day_of_week, start_time, end_time, session_type)
  values (v_university_id, v_semester_id, v_course_web, v_instructor_1, v_classroom_1, v_level_4, v_department_id, 'sunday', '09:30', '12:00', 'lecture')
  returning id into v_schedule_web;

  insert into schedules (university_id, semester_id, course_id, instructor_id, classroom_id, academic_level_id, department_id, day_of_week, start_time, end_time, session_type)
  values (v_university_id, v_semester_id, v_course_islam, v_instructor_3, v_classroom_2, v_level_4, v_department_id, 'sunday', '12:30', '14:10', 'lecture');

  insert into schedules (university_id, semester_id, course_id, instructor_id, classroom_id, academic_level_id, department_id, day_of_week, start_time, end_time, session_type)
  values (v_university_id, v_semester_id, v_course_mobile, v_instructor_1, v_classroom_1, v_level_4, v_department_id, 'monday', '09:30', '12:00', 'lecture');

  insert into schedules (university_id, semester_id, course_id, instructor_id, classroom_id, academic_level_id, department_id, day_of_week, start_time, end_time, session_type)
  values (v_university_id, v_semester_id, v_course_db, v_instructor_2, v_classroom_2, v_level_4, v_department_id, 'monday', '13:00', '15:30', 'lecture');

  insert into schedules (university_id, semester_id, course_id, instructor_id, classroom_id, academic_level_id, department_id, day_of_week, start_time, end_time, session_type)
  values (v_university_id, v_semester_id, v_course_se, v_instructor_2, v_classroom_1, v_level_4, v_department_id, 'tuesday', '10:00', '12:00', 'lecture');

  -- exams
  insert into exams (university_id, semester_id, course_id, classroom_id, exam_type, exam_date, start_time, end_time, max_score)
  values
    (v_university_id, v_semester_id, v_course_web, v_classroom_1, 'final', '2025-06-18', '09:00', '11:00', 100),
    (v_university_id, v_semester_id, v_course_db, v_classroom_2, 'final', '2025-06-21', '11:00', '13:00', 100),
    (v_university_id, v_semester_id, v_course_se, v_classroom_1, 'final', '2025-06-25', '09:00', '11:00', 100),
    (v_university_id, v_semester_id, v_course_mobile, v_classroom_1, 'final', '2025-06-28', '13:00', '15:00', 100);

  -- grades for the demo student, published
  insert into grades (university_id, student_id, course_id, semester_id, coursework_score, final_exam_score, total_score, letter_grade, grade_points, is_published, entered_by)
  values
    (v_university_id, v_student_id, v_course_web, v_semester_id, 38, 55, 93, 'A', 4.00, true, v_instructor_1),
    (v_university_id, v_student_id, v_course_db, v_semester_id, 34, 50, 84, 'B+', 3.50, true, v_instructor_2),
    (v_university_id, v_student_id, v_course_mobile, v_semester_id, 36, 50, 86, 'A-', 3.75, true, v_instructor_1),
    (v_university_id, v_student_id, v_course_se, v_semester_id, 30, 48, 78, 'B', 3.00, true, v_instructor_2),
    (v_university_id, v_student_id, v_course_islam, v_semester_id, 35, 53, 88, 'A', 4.00, true, v_instructor_3);

  -- attendance (sample sessions for the web course)
  insert into attendance (university_id, student_id, schedule_id, course_id, semester_id, session_date, status)
  select
    v_university_id, v_student_id, v_schedule_web, v_course_web, v_semester_id,
    d::date,
    case when random() < 0.92 then 'present' else 'absent' end::attendance_status
  from generate_series('2025-02-02'::date, '2025-04-27'::date, interval '7 days') as d;

  -- payments
  insert into payments (university_id, student_id, semester_id, description, amount, currency, due_date, paid_date, status)
  values
    (v_university_id, v_student_id, v_semester_id, 'دفعة أولى - الفصل الثاني', 50000, 'YER', '2025-03-01', '2025-03-01', 'paid'),
    (v_university_id, v_student_id, v_semester_id, 'دفعة ثانية - الفصل الثاني', 50000, 'YER', '2025-04-01', '2025-04-01', 'paid'),
    (v_university_id, v_student_id, v_semester_id, 'دفعة ثالثة - الفصل الثاني', 50000, 'YER', '2025-05-30', null, 'pending');

  -- announcements
  insert into announcements (university_id, title, body, status, is_pinned, published_at)
  values (v_university_id, 'نتائج الفصل الثاني متاحة الآن', 'يمكن للطلاب الاطلاع على نتائج الفصل الثاني من خلال صفحة النتائج.', 'published', true, now());

  -- activities
  insert into activities (university_id, title, description, category, location, start_date, end_date, start_time)
  values
    (v_university_id, 'هاكاثون الذكاء الاصطناعي 2025', 'مسابقة برمجية لطلاب الكلية حول تطبيقات الذكاء الاصطناعي.', 'competition', 'مبنى الحاسوب - القاعة الكبرى', '2025-06-20', '2025-06-22', '09:00'),
    (v_university_id, 'ندوة مستقبل التكنولوجيا في اليمن', 'ندوة بمشاركة خبراء التقنية في اليمن.', 'seminar', 'قاعة المؤتمرات', '2025-06-25', null, '10:00'),
    (v_university_id, 'ورشة تطوير تطبيقات الجوال', 'ورشة عملية لتعلم أساسيات تطوير تطبيقات الجوال.', 'workshop', 'معمل الحاسوب 2', '2025-06-28', null, '13:00');

  -- notifications
  insert into notifications (university_id, title, body, audience, sent_by)
  values (v_university_id, 'نتائج الفصل الثاني متاحة', 'يمكنك الآن الاطلاع على نتائجك للفصل الثاني من العام الأكاديمي 2024/2025', 'all', 'شؤون الطلاب');

  insert into notifications (university_id, title, body, audience, academic_level_id, sent_by)
  values (v_university_id, 'تذكير بالرسوم الدراسية', 'آخر موعد للدفعة الثالثة هو 30 يونيو 2025.', 'level', v_level_4, 'الشؤون المالية');

end $$;
