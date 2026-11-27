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
