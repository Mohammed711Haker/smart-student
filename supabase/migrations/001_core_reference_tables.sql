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
