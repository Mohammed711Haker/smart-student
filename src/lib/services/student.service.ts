import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { StudentProfile } from "@/types";
import type { StudentSearchFilters } from "@/lib/validations/student.schema";
import type { PaginatedResult } from "@/types";
import type { Student } from "@/types";

/**
 * Data-access functions for the students table. Every function here
 * uses the RLS-respecting server client (src/lib/supabase/server.ts),
 * so a student calling getStudentProfile() can only ever resolve
 * their own row, and a staff member calling searchStudents() sees
 * exactly what their role's RLS policy permits — no extra
 * authorization checks are duplicated here on purpose.
 */

export async function getStudentProfileByClerkId(
  clerkUserId: string
): Promise<StudentProfile | null> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("students")
    .select(
      `
      *,
      university:universities ( id, name, logo_url, primary_color ),
      faculty:faculties ( id, name ),
      department:departments ( id, name ),
      academic_level:academic_levels ( id, name, level_order )
    `
    )
    .eq("clerk_user_id", clerkUserId)
    .maybeSingle();

  if (error) {
    // Throw so requireStudentProfile's try/catch can redirect to /setup-required
    // instead of silently returning null (which caused the blank page before).
    throw new Error(`[student.service] getStudentProfileByClerkId: ${error.message}`);
  }

  return data as unknown as StudentProfile | null;
}

export async function getStudentById(studentId: string): Promise<Student | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("students")
    .select("*")
    .eq("id", studentId)
    .maybeSingle();

  if (error) {
    console.error("[student.service] getStudentById failed:", error.message);
    return null;
  }
  return data;
}

export async function searchStudents(
  filters: StudentSearchFilters
): Promise<PaginatedResult<StudentProfile>> {
  const supabase = await createSupabaseServerClient();
  const from = (filters.page - 1) * filters.pageSize;
  const to = from + filters.pageSize - 1;

  let query = supabase
    .from("students")
    .select(
      `
      *,
      university:universities ( id, name, logo_url, primary_color ),
      faculty:faculties ( id, name ),
      department:departments ( id, name ),
      academic_level:academic_levels ( id, name, level_order )
    `,
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  if (filters.query) {
    query = query.or(
      `full_name.ilike.%${filters.query}%,student_number.ilike.%${filters.query}%,email.ilike.%${filters.query}%`
    );
  }
  if (filters.faculty_id) query = query.eq("faculty_id", filters.faculty_id);
  if (filters.department_id) query = query.eq("department_id", filters.department_id);
  if (filters.academic_level_id)
    query = query.eq("academic_level_id", filters.academic_level_id);
  if (filters.status) query = query.eq("status", filters.status);

  const { data, error, count } = await query;

  if (error) {
    console.error("[student.service] searchStudents failed:", error.message);
    return { items: [], total: 0, page: filters.page, pageSize: filters.pageSize, totalPages: 0 };
  }

  const total = count ?? 0;
  return {
    items: (data ?? []) as unknown as StudentProfile[],
    total,
    page: filters.page,
    pageSize: filters.pageSize,
    totalPages: Math.max(1, Math.ceil(total / filters.pageSize)),
  };
}
