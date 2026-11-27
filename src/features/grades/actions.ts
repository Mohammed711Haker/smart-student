"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/clerk/current-actor";
import { writeAuditLog } from "@/lib/services/audit.service";
import { upsertGrade as upsertGradeInDb, importGrades as importGradesInDb } from "@/lib/services/grade.service";
import {
  upsertGradeSchema,
  gradeImportSchema,
  type UpsertGradeInput,
  type GradeImportInput,
  type GradeImportResult,
} from "@/lib/validations/grade.schema";
import type { ActionResult, Grade } from "@/types";

export async function upsertGradeAction(input: UpsertGradeInput): Promise<ActionResult<Grade>> {
  const actor = await requireRole("student_affairs", "admin");

  const parsed = upsertGradeSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "بيانات غير صحيحة", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  if (!actor.universityId) {
    return { success: false, error: "الحساب غير مرتبط بجامعة" };
  }

  const { data, error } = await upsertGradeInDb({
    universityId: actor.universityId,
    studentId: parsed.data.student_id,
    courseId: parsed.data.course_id,
    semesterId: parsed.data.semester_id,
    courseworkScore: parsed.data.coursework_score ?? null,
    finalExamScore: parsed.data.final_exam_score ?? null,
    isPublished: parsed.data.is_published,
    enteredBy: null,
  });

  if (error || !data) {
    return { success: false, error: "تعذر حفظ الدرجة: " + (error?.message ?? "خطأ غير معروف") };
  }

  await writeAuditLog({
    universityId: data.university_id,
    actorClerkUserId: actor.clerkUserId,
    actorRole: actor.role,
    action: "grade_upserted",
    entityType: "grades",
    entityId: data.id,
    afterData: data,
  });

  revalidatePath("/admin/grades");
  return { success: true, data };
}

/**
 * Bulk import entry point — called after the client has parsed the
 * uploaded .xlsx with the `xlsx` package (SheetJS) into plain rows.
 * Actual parsing happens client-side (see
 * src/features/grades/components/grade-import-dialog.tsx) so the
 * user gets immediate column-validation feedback; this action only
 * trusts the already-validated rows and performs the database writes.
 */
export async function importGradesAction(
  input: GradeImportInput,
  universityId: string
): Promise<ActionResult<GradeImportResult>> {
  const actor = await requireRole("student_affairs", "admin");

  const parsed = gradeImportSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "ملف غير صالح", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const result = await importGradesInDb({
    courseId: parsed.data.course_id,
    semesterId: parsed.data.semester_id,
    universityId,
    rows: parsed.data.rows,
    enteredBy: null,
  });

  await writeAuditLog({
    universityId,
    actorClerkUserId: actor.clerkUserId,
    actorRole: actor.role,
    action: "grades_bulk_imported",
    entityType: "grades",
    afterData: {
      course_id: parsed.data.course_id,
      semester_id: parsed.data.semester_id,
      total: result.totalRows,
      succeeded: result.succeeded,
      failed: result.failed.length,
    },
  });

  revalidatePath("/admin/grades");
  return { success: true, data: result };
}
