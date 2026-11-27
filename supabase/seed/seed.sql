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
