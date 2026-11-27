"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/clerk/current-actor";
import { writeAuditLog } from "@/lib/services/audit.service";
import { z } from "zod";
import type { ActionResult } from "@/types";

const attendanceStatusEnum = z.enum(["present", "absent", "late", "excused"]);

const markAttendanceSchema = z.object({
  university_id: z.string().uuid(),
  schedule_id: z.string().uuid(),
  course_id: z.string().uuid(),
  semester_id: z.string().uuid(),
  session_date: z.string(),
  entries: z
    .array(
      z.object({
        student_id: z.string().uuid(),
        status: attendanceStatusEnum,
        notes: z.string().optional(),
      })
    )
    .min(1, "لا يوجد طلاب لتسجيل الحضور"),
});

export type MarkAttendanceInput = z.infer<typeof markAttendanceSchema>;

/**
 * Bulk-upserts attendance for every student in a class session at
 * once (one row per checkbox state on the staff attendance screen).
 * unique(student_id, schedule_id, session_date) makes this safely
 * re-runnable if staff corrects a session later that day.
 */
export async function markAttendanceAction(input: MarkAttendanceInput): Promise<ActionResult<{ count: number }>> {
  const actor = await requireRole("student_affairs", "admin");

  const parsed = markAttendanceSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "بيانات غير صحيحة", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createSupabaseServerClient();
  const rows = parsed.data.entries.map((entry) => ({
    university_id: parsed.data.university_id,
    student_id: entry.student_id,
    schedule_id: parsed.data.schedule_id,
    course_id: parsed.data.course_id,
    semester_id: parsed.data.semester_id,
    session_date: parsed.data.session_date,
    status: entry.status,
    notes: entry.notes ?? null,
  }));

  const { data, error } = await supabase
    .from("attendance")
    .upsert(rows, { onConflict: "student_id,schedule_id,session_date" })
    .select("id");

  if (error) {
    return { success: false, error: "تعذر حفظ الحضور: " + error.message };
  }

  await writeAuditLog({
    universityId: parsed.data.university_id,
    actorClerkUserId: actor.clerkUserId,
    actorRole: actor.role,
    action: "attendance_marked",
    entityType: "attendance",
    afterData: {
      schedule_id: parsed.data.schedule_id,
      session_date: parsed.data.session_date,
      count: data?.length ?? 0,
    },
  });

  revalidatePath("/staff/attendance");
  return { success: true, data: { count: data?.length ?? 0 } };
}
