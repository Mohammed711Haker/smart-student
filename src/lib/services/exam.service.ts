import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ExamWithCourse } from "@/types";

/**
 * Returns the signed-in student's exam schedule for the given
 * semester, joined with course + classroom. Relies entirely on the
 * "exams_select_own_scope" RLS policy (matches the student's own
 * academic_level_id + department_id via their schedules) — no manual
 * student filtering here.
 */
export async function getStudentExams(semesterId: string): Promise<ExamWithCourse[]> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("exams")
    .select(
      `
      *,
      course:courses ( id, name, code ),
      classroom:classrooms ( id, building, room_number )
    `
    )
    .eq("semester_id", semesterId)
    .order("exam_date", { ascending: true })
    .order("start_time", { ascending: true });

  if (error) {
    console.error("[exam.service] getStudentExams failed:", error.message);
    return [];
  }

  return (data ?? []) as unknown as ExamWithCourse[];
}

/** Staff/admin variant — explicit course filter, not limited by student RLS scope. */
export async function getExamsForCourse(courseId: string, semesterId: string): Promise<ExamWithCourse[]> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("exams")
    .select(
      `
      *,
      course:courses ( id, name, code ),
      classroom:classrooms ( id, building, room_number )
    `
    )
    .eq("course_id", courseId)
    .eq("semester_id", semesterId)
    .order("exam_date", { ascending: true });

  if (error) {
    console.error("[exam.service] getExamsForCourse failed:", error.message);
    return [];
  }

  return (data ?? []) as unknown as ExamWithCourse[];
}

/** Admin/staff variant — all exams for a given semester, no student scope restriction. */
export async function getExamsForSemester(semesterId: string): Promise<ExamWithCourse[]> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("exams")
    .select(
      `
      *,
      course:courses ( id, name, code ),
      classroom:classrooms ( id, building, room_number )
    `
    )
    .eq("semester_id", semesterId)
    .order("exam_date", { ascending: true })
    .order("start_time", { ascending: true });

  if (error) {
    console.error("[exam.service] getExamsForSemester failed:", error.message);
    return [];
  }

  return (data ?? []) as unknown as ExamWithCourse[];
}
