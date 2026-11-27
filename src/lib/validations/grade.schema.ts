import { z } from "zod";

export const gradeLetterEnum = z.enum([
  "A+", "A", "A-",
  "B+", "B", "B-",
  "C+", "C", "C-",
  "D+", "D",
  "F", "I", "W",
]);

export const upsertGradeSchema = z.object({
  student_id: z.string().uuid(),
  course_id: z.string().uuid(),
  semester_id: z.string().uuid(),
  coursework_score: z.number().min(0).max(100).nullable().optional(),
  final_exam_score: z.number().min(0).max(100).nullable().optional(),
  is_published: z.boolean().default(false),
});

export type UpsertGradeInput = z.infer<typeof upsertGradeSchema>;

/** One row as parsed from an uploaded Excel sheet, before DB lookup/validation. */
export const gradeImportRowSchema = z.object({
  student_number: z.string().min(1, "رقم القيد مطلوب"),
  coursework_score: z.coerce.number().min(0).max(100).optional(),
  final_exam_score: z.coerce.number().min(0).max(100).optional(),
});

export type GradeImportRow = z.infer<typeof gradeImportRowSchema>;

export const gradeImportSchema = z.object({
  course_id: z.string().uuid(),
  semester_id: z.string().uuid(),
  rows: z.array(gradeImportRowSchema).min(1, "لا توجد بيانات صالحة في الملف"),
});

export type GradeImportInput = z.infer<typeof gradeImportSchema>;

/** Result of a grade import — used to show the staff member a per-row report. */
export interface GradeImportResult {
  totalRows: number;
  succeeded: number;
  failed: Array<{ row: number; student_number: string; reason: string }>;
}
