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
