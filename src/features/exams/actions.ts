"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/clerk/current-actor";
import { writeAuditLog } from "@/lib/services/audit.service";
import type { ActionResult, Exam } from "@/types";

const upsertExamSchema = z.object({
  university_id: z.string().uuid(),
  semester_id: z.string().uuid(),
  course_id: z.string().uuid(),
  classroom_id: z.string().uuid().optional(),
  exam_type: z.enum(["midterm","final","quiz","practical"]).default("final"),
  exam_date: z.string(),
  start_time: z.string(),
  end_time: z.string(),
  max_score: z.number().default(100),
});

export type UpsertExamInput = z.infer<typeof upsertExamSchema>;

export async function createExam(input: UpsertExamInput): Promise<ActionResult<Exam>> {
  const actor = await requireRole("student_affairs","admin");
  const parsed = upsertExamSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "بيانات غير صحيحة" };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("exams").insert(parsed.data).select().single();
  if (error) return { success: false, error: "تعذر إنشاء الاختبار: " + error.message };

  await writeAuditLog({ universityId: data.university_id, actorClerkUserId: actor.clerkUserId, actorRole: actor.role, action: "exam_created", entityType: "exams", entityId: data.id });
  revalidatePath("/admin/exams");
  return { success: true, data };
}

export async function deleteExam(examId: string): Promise<ActionResult> {
  const actor = await requireRole("student_affairs","admin");
  const supabase = await createSupabaseServerClient();
  const { data: before } = await supabase.from("exams").select("university_id").eq("id", examId).single();
  const { error } = await supabase.from("exams").delete().eq("id", examId);
  if (error) return { success: false, error: "تعذر حذف الاختبار: " + error.message };

  await writeAuditLog({ universityId: before?.university_id ?? null, actorClerkUserId: actor.clerkUserId, actorRole: actor.role, action: "exam_deleted", entityType: "exams", entityId: examId });
  revalidatePath("/admin/exams");
  return { success: true, data: undefined };
}
