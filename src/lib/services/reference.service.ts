import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  Faculty,
  Department,
  AcademicLevel,
  Semester,
  Course,
  Instructor,
  Classroom,
  University,
} from "@/types";

/**
 * Shared lookup/reference-data queries. These back every dropdown and
 * filter control in the admin UI (faculty pickers, department
 * pickers, semester selectors, ...). Centralizing them here means a
 * single cached/typed source instead of ad-hoc queries scattered
 * across form components.
 */

export async function getUniversities(): Promise<University[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("universities")
    .select("*")
    .eq("is_active", true)
    .order("name");

  if (error) {
    console.error("[reference.service] getUniversities failed:", error.message);
    return [];
  }
  return data ?? [];
}

export async function getUniversityById(universityId: string): Promise<University | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("universities")
    .select("*")
    .eq("id", universityId)
    .maybeSingle();

  if (error) {
    console.error("[reference.service] getUniversityById failed:", error.message);
    return null;
  }
  return data;
}

export async function getFaculties(universityId: string): Promise<Faculty[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("faculties")
    .select("*")
    .eq("university_id", universityId)
    .eq("is_active", true)
    .order("name");

  if (error) {
    console.error("[reference.service] getFaculties failed:", error.message);
    return [];
  }
  return data ?? [];
}

export async function getDepartments(facultyId: string): Promise<Department[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("departments")
    .select("*")
    .eq("faculty_id", facultyId)
    .eq("is_active", true)
    .order("name");

  if (error) {
    console.error("[reference.service] getDepartments failed:", error.message);
    return [];
  }
  return data ?? [];
}

export async function getAcademicLevels(universityId: string): Promise<AcademicLevel[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("academic_levels")
    .select("*")
    .eq("university_id", universityId)
    .order("level_order");

  if (error) {
    console.error("[reference.service] getAcademicLevels failed:", error.message);
    return [];
  }
  return data ?? [];
}

export async function getSemesters(universityId: string): Promise<Semester[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("semesters")
    .select("*")
    .eq("university_id", universityId)
    .order("start_date", { ascending: false });

  if (error) {
    console.error("[reference.service] getSemesters failed:", error.message);
    return [];
  }
  return data ?? [];
}

export async function getCurrentSemester(universityId: string): Promise<Semester | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("semesters")
    .select("*")
    .eq("university_id", universityId)
    .eq("is_current", true)
    .maybeSingle();

  if (error) {
    console.error("[reference.service] getCurrentSemester failed:", error.message);
    return null;
  }
  return data;
}

export async function getCourses(departmentId: string): Promise<Course[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("courses")
    .select("*")
    .eq("department_id", departmentId)
    .eq("is_active", true)
    .order("code");

  if (error) {
    console.error("[reference.service] getCourses failed:", error.message);
    return [];
  }
  return data ?? [];
}

export async function getInstructors(universityId: string): Promise<Instructor[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("instructors")
    .select("*")
    .eq("university_id", universityId)
    .eq("is_active", true)
    .order("full_name");

  if (error) {
    console.error("[reference.service] getInstructors failed:", error.message);
    return [];
  }
  return data ?? [];
}

export async function getClassrooms(universityId: string): Promise<Classroom[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("classrooms")
    .select("*")
    .eq("university_id", universityId)
    .order("building");

  if (error) {
    console.error("[reference.service] getClassrooms failed:", error.message);
    return [];
  }
  return data ?? [];
}
