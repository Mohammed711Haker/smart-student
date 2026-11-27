"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/clerk/current-actor";
import { writeAuditLog } from "@/lib/services/audit.service";
import type { ActionResult, Schedule } from "@/types";

const upsertScheduleSchema = z.object({
  university_id: z.string().uuid(),
  semester_id: z.string().uuid(),
  course_id: z.string().uuid(),
  instructor_id: z.string().uuid().optional(),
  classroom_id: z.string().uuid().optional(),
  academic_level_id: z.string().uuid(),
  department_id: z.string().uuid(),
  day_of_week: z.enum(["sunday","monday","tuesday","wednesday","thursday","friday","saturday"]),
  start_time: z.string().regex(/^\d{2}:\d{2}$/),
  end_time: z.string().regex(/^\d{2}:\d{2}$/),
  session_type: z.enum(["lecture","lab","tutorial"]).default("lecture"),
});

export type UpsertScheduleInput = z.infer<typeof upsertScheduleSchema>;

export async function createSchedule(input: UpsertScheduleInput): Promise<ActionResult<Schedule>> {
  const actor = await requireRole("student_affairs", "admin");
  const parsed = upsertScheduleSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "بيانات غير صحيحة" };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("schedules").insert(parsed.data).select().single();

  if (error) return { success: false, error: "تعذر إنشاء الجدول: " + error.message };

  await writeAuditLog({ universityId: data.university_id, actorClerkUserId: actor.clerkUserId, actorRole: actor.role, action: "schedule_created", entityType: "schedules", entityId: data.id });
  revalidatePath("/admin/schedules");
  return { success: true, data };
}

export async function updateSchedule(id: string, input: Partial<UpsertScheduleInput>): Promise<ActionResult<Schedule>> {
  const actor = await requireRole("student_affairs", "admin");
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("schedules").update(input).eq("id", id).select().single();

  if (error) return { success: false, error: "تعذر تحديث الجدول: " + error.message };

  await writeAuditLog({ universityId: data.university_id, actorClerkUserId: actor.clerkUserId, actorRole: actor.role, action: "schedule_updated", entityType: "schedules", entityId: data.id });
  revalidatePath("/admin/schedules");
  return { success: true, data };
}

export async function deleteSchedule(scheduleId: string): Promise<ActionResult> {
  const actor = await requireRole("student_affairs", "admin");
  const supabase = await createSupabaseServerClient();
  const { data: before } = await supabase.from("schedules").select("university_id").eq("id", scheduleId).single();
  const { error } = await supabase.from("schedules").delete().eq("id", scheduleId);

  if (error) return { success: false, error: "تعذر حذف الجلسة: " + error.message };

  await writeAuditLog({ universityId: before?.university_id ?? null, actorClerkUserId: actor.clerkUserId, actorRole: actor.role, action: "schedule_deleted", entityType: "schedules", entityId: scheduleId });
  revalidatePath("/admin/schedules");
  return { success: true, data: undefined };
}
