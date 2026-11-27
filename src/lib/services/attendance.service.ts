import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AttendanceSummary, Attendance, Course } from "@/types";

export interface AttendanceSummaryWithCourse extends AttendanceSummary {
  course: Pick<Course, "id" | "name" | "code">;
}

export async function getStudentAttendanceSummary(
  studentId: string
): Promise<AttendanceSummary[]> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("student_attendance_summary")
    .select("*")
    .eq("student_id", studentId);

  if (error) {
    console.error("[attendance.service] getStudentAttendanceSummary failed:", error.message);
    return [];
  }

  return data ?? [];
}

/**
 * Same as getStudentAttendanceSummary but joins course name/code for
 * display, since the underlying view intentionally stays minimal
 * (course_id only) rather than being widened for one screen's needs.
 */
export async function getStudentAttendanceSummaryWithCourses(
  studentId: string
): Promise<AttendanceSummaryWithCourse[]> {
  const supabase = await createSupabaseServerClient();

  const { data: summary, error } = await supabase
    .from("student_attendance_summary")
    .select("*")
    .eq("student_id", studentId);

  if (error) {
    console.error("[attendance.service] getStudentAttendanceSummaryWithCourses failed:", error.message);
    return [];
  }
  if (!summary || summary.length === 0) return [];

  const courseIds = summary.map((s) => s.course_id);
  const { data: courses, error: coursesError } = await supabase
    .from("courses")
    .select("id, name, code")
    .in("id", courseIds);

  if (coursesError) {
    console.error("[attendance.service] course lookup failed:", coursesError.message);
    return [];
  }

  const courseById = new Map((courses ?? []).map((c) => [c.id, c]));

  return summary
    .map((row) => {
      const course = courseById.get(row.course_id);
      if (!course) return null;
      return { ...row, course };
    })
    .filter((row): row is AttendanceSummaryWithCourse => row !== null);
}

export async function getStudentAttendanceForCourse(
  studentId: string,
  courseId: string
): Promise<Attendance[]> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("attendance")
    .select("*")
    .eq("student_id", studentId)
    .eq("course_id", courseId)
    .order("session_date", { ascending: false });

  if (error) {
    console.error("[attendance.service] getStudentAttendanceForCourse failed:", error.message);
    return [];
  }

  return data ?? [];
}
