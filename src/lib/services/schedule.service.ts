import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ScheduleWithDetails } from "@/types";

/**
 * Returns the signed-in student's full weekly schedule for the given
 * semester, joined with course/instructor/classroom details.
 * Relies entirely on the "schedules_select_own_scope" RLS policy to
 * limit rows to the caller's own academic_level_id + department_id —
 * no manual filtering by student here.
 */
export async function getStudentSchedule(semesterId: string): Promise<ScheduleWithDetails[]> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("schedules")
    .select(
      `
      *,
      course:courses ( id, name, name_en, code, credit_hours ),
      instructor:instructors ( id, full_name ),
      classroom:classrooms ( id, building, room_number )
    `
    )
    .eq("semester_id", semesterId)
    .order("day_of_week", { ascending: true })
    .order("start_time", { ascending: true });

  if (error) {
    console.error("[schedule.service] getStudentSchedule failed:", error.message);
    return [];
  }

  return (data ?? []) as unknown as ScheduleWithDetails[];
}

/** Admin/staff variant — explicit scope filters since staff aren't limited by the student RLS policy. */
export async function getScheduleForScope(params: {
  semesterId: string;
  academicLevelId?: string;
  departmentId?: string;
}): Promise<ScheduleWithDetails[]> {
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("schedules")
    .select(
      `
      *,
      course:courses ( id, name, name_en, code, credit_hours ),
      instructor:instructors ( id, full_name ),
      classroom:classrooms ( id, building, room_number )
    `
    )
    .eq("semester_id", params.semesterId)
    .order("day_of_week", { ascending: true })
    .order("start_time", { ascending: true });

  if (params.academicLevelId) query = query.eq("academic_level_id", params.academicLevelId);
  if (params.departmentId) query = query.eq("department_id", params.departmentId);

  const { data, error } = await query;

  if (error) {
    console.error("[schedule.service] getScheduleForScope failed:", error.message);
    return [];
  }

  return (data ?? []) as unknown as ScheduleWithDetails[];
}
