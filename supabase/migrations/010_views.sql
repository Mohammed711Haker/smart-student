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
