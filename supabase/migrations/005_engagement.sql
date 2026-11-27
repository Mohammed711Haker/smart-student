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
