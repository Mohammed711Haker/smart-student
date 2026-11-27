import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { GradeWithCourse } from "@/types";
import type { GradeImportRow, GradeImportResult } from "@/lib/validations/grade.schema";

/** A simple linear scale; replace with the university's official policy table if it differs. */
function scoreToLetterAndPoints(totalScore: number): { letter: GradeWithCourse["letter_grade"]; points: number } {
  if (totalScore >= 95) return { letter: "A+", points: 4.0 };
  if (totalScore >= 90) return { letter: "A", points: 4.0 };
  if (totalScore >= 85) return { letter: "A-", points: 3.75 };
  if (totalScore >= 80) return { letter: "B+", points: 3.5 };
  if (totalScore >= 75) return { letter: "B", points: 3.0 };
  if (totalScore >= 70) return { letter: "B-", points: 2.75 };
  if (totalScore >= 65) return { letter: "C+", points: 2.5 };
  if (totalScore >= 60) return { letter: "C", points: 2.0 };
  if (totalScore >= 55) return { letter: "C-", points: 1.75 };
  if (totalScore >= 50) return { letter: "D+", points: 1.5 };
  if (totalScore >= 45) return { letter: "D", points: 1.0 };
  return { letter: "F", points: 0.0 };
}

export async function getStudentGrades(
  studentId: string,
  semesterId?: string
): Promise<GradeWithCourse[]> {
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("grades")
    .select(
      `
      *,
      course:courses ( id, name, code, credit_hours )
    `
    )
    .eq("student_id", studentId)
    .order("created_at", { ascending: false });

  if (semesterId) query = query.eq("semester_id", semesterId);

  const { data, error } = await query;

  if (error) {
    console.error("[grade.service] getStudentGrades failed:", error.message);
    return [];
  }

  return (data ?? []) as unknown as GradeWithCourse[];
}

/** Manual single-grade entry/update by staff. Computes total/letter/points server-side. */
export async function upsertGrade(params: {
  universityId: string;
  studentId: string;
  courseId: string;
  semesterId: string;
  courseworkScore: number | null;
  finalExamScore: number | null;
  isPublished: boolean;
  enteredBy: string | null;
}) {
  const supabase = await createSupabaseServerClient();

  const total =
    params.courseworkScore != null && params.finalExamScore != null
      ? params.courseworkScore + params.finalExamScore
      : null;
  const { letter, points } = total != null ? scoreToLetterAndPoints(total) : { letter: null, points: null };

  return supabase
    .from("grades")
    .upsert(
      {
        university_id: params.universityId,
        student_id: params.studentId,
        course_id: params.courseId,
        semester_id: params.semesterId,
        coursework_score: params.courseworkScore,
        final_exam_score: params.finalExamScore,
        total_score: total,
        letter_grade: letter,
        grade_points: points,
        is_published: params.isPublished,
        entered_by: params.enteredBy,
      },
      { onConflict: "student_id,course_id,semester_id" }
    )
    .select()
    .single();
}

/**
 * Bulk grade import from a parsed Excel sheet. Resolves each
 * student_number to a students.id within the given course's
 * university before writing, and reports per-row failures (e.g.
 * unknown student number) back to the caller for display.
 */
export async function importGrades(params: {
  courseId: string;
  semesterId: string;
  universityId: string;
  rows: GradeImportRow[];
  enteredBy: string | null;
}): Promise<GradeImportResult> {
  const supabase = await createSupabaseServerClient();
  const result: GradeImportResult = { totalRows: params.rows.length, succeeded: 0, failed: [] };

  const studentNumbers = params.rows.map((r) => r.student_number);
  const { data: matchedStudents, error: lookupError } = await supabase
    .from("students")
    .select("id, student_number")
    .eq("university_id", params.universityId)
    .in("student_number", studentNumbers);

  if (lookupError) {
    result.failed = params.rows.map((row, idx) => ({
      row: idx + 1,
      student_number: row.student_number,
      reason: "تعذر الاتصال بقاعدة البيانات",
    }));
    return result;
  }

  const studentIdByNumber = new Map(
    (matchedStudents ?? []).map((s) => [s.student_number, s.id])
  );

  for (let i = 0; i < params.rows.length; i++) {
    const row = params.rows[i];
    const studentId = studentIdByNumber.get(row.student_number);

    if (!studentId) {
      result.failed.push({
        row: i + 1,
        student_number: row.student_number,
        reason: "رقم القيد غير موجود في هذه الجامعة",
      });
      continue;
    }

    const { error } = await upsertGrade({
      universityId: params.universityId,
      studentId,
      courseId: params.courseId,
      semesterId: params.semesterId,
      courseworkScore: row.coursework_score ?? null,
      finalExamScore: row.final_exam_score ?? null,
      isPublished: false,
      enteredBy: params.enteredBy,
    });

    if (error) {
      result.failed.push({ row: i + 1, student_number: row.student_number, reason: error.message });
    } else {
      result.succeeded += 1;
    }
  }

  return result;
}

/** Staff/admin — all grades for a specific course in a semester, with student info. */
export async function getGradesForCourse(
  courseId: string,
  semesterId: string
): Promise<Array<GradeWithCourse & { student: { id: string; full_name: string; student_number: string } }>> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("grades")
    .select(`
      *,
      course:courses ( id, name, code, credit_hours ),
      student:students ( id, full_name, student_number )
    `)
    .eq("course_id", courseId)
    .eq("semester_id", semesterId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("[grade.service] getGradesForCourse failed:", error.message);
    return [];
  }

  return (data ?? []) as unknown as Array<GradeWithCourse & { student: { id: string; full_name: string; student_number: string } }>;
}
