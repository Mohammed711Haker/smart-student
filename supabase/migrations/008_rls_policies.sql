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
