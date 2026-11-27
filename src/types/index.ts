import type { Tables, Views } from "./database.types";

/**
 * Domain-level types. Components and server actions should import from
 * here, not from database.types.ts directly — this keeps the rest of
 * the app decoupled from the exact shape of the database row.
 */

export type University = Tables<"universities">;
export type Faculty = Tables<"faculties">;
export type Department = Tables<"departments">;
export type AcademicLevel = Tables<"academic_levels">;
export type Semester = Tables<"semesters">;
export type Role = Tables<"roles">;
export type Student = Tables<"students">;
export type Instructor = Tables<"instructors">;
export type Course = Tables<"courses">;
export type Classroom = Tables<"classrooms">;
export type Schedule = Tables<"schedules">;
export type Exam = Tables<"exams">;
export type Grade = Tables<"grades">;
export type Attendance = Tables<"attendance">;
export type Payment = Tables<"payments">;
export type Announcement = Tables<"announcements">;
export type Activity = Tables<"activities">;
export type Notification = Tables<"notifications">;
export type NotificationRead = Tables<"notification_reads">;
export type AuditLog = Tables<"audit_logs">;

export type AttendanceSummary = Views<"student_attendance_summary">;
export type AdminDashboardStats = Views<"admin_dashboard_stats">;

/** A schedule row joined with the course/instructor/classroom names needed for display. */
export interface ScheduleWithDetails extends Schedule {
  course: Pick<Course, "id" | "name" | "name_en" | "code" | "credit_hours">;
  instructor: Pick<Instructor, "id" | "full_name"> | null;
  classroom: Pick<Classroom, "id" | "building" | "room_number"> | null;
}

/** A grade row joined with course info, as shown on the student grades page. */
export interface GradeWithCourse extends Grade {
  course: Pick<Course, "id" | "name" | "code" | "credit_hours">;
}

/** An exam row joined with course info, as shown on the student exams page. */
export interface ExamWithCourse extends Exam {
  course: Pick<Course, "id" | "name" | "code">;
  classroom: Pick<Classroom, "id" | "building" | "room_number"> | null;
}

/** The fully-resolved student profile used on the home/profile pages. */
export interface StudentProfile extends Student {
  university: Pick<University, "id" | "name" | "logo_url" | "primary_color">;
  faculty: Pick<Faculty, "id" | "name">;
  department: Pick<Department, "id" | "name">;
  academic_level: Pick<AcademicLevel, "id" | "name" | "level_order">;
}

/** Result shape returned by every server action — consistent success/error contract. */
export type ActionResult<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

/** Pagination params shared by every list-fetching query. */
export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
