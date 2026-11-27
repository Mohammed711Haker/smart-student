import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Notification } from "@/types";
import type { SendNotificationInput } from "@/lib/validations/notification.schema";

/**
 * Returns notifications visible to the signed-in student, relying on
 * the "notifications_select_scoped" RLS policy (matches audience =
 * 'all', or the student's own faculty/department/level/id).
 */
export async function getStudentNotifications(): Promise<Notification[]> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .order("sent_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error("[notification.service] getStudentNotifications failed:", error.message);
    return [];
  }

  return data ?? [];
}

export async function getReadNotificationIds(studentId: string): Promise<Set<string>> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("notification_reads")
    .select("notification_id")
    .eq("student_id", studentId);

  if (error) {
    console.error("[notification.service] getReadNotificationIds failed:", error.message);
    return new Set();
  }

  return new Set((data ?? []).map((row) => row.notification_id));
}

export async function getUnreadNotificationCount(studentId: string): Promise<number> {
  const supabase = await createSupabaseServerClient();

  const { count: totalVisible, error: visibleError } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true });

  const { count: readCount, error: readError } = await supabase
    .from("notification_reads")
    .select("id", { count: "exact", head: true })
    .eq("student_id", studentId);

  if (visibleError || readError) {
    console.error(
      "[notification.service] getUnreadNotificationCount failed:",
      visibleError?.message,
      readError?.message
    );
    return 0;
  }

  return Math.max(0, (totalVisible ?? 0) - (readCount ?? 0));
}

export async function markNotificationRead(notificationId: string, studentId: string) {
  const supabase = await createSupabaseServerClient();
  return supabase
    .from("notification_reads")
    .upsert(
      { notification_id: notificationId, student_id: studentId },
      { onConflict: "notification_id,student_id" }
    );
}

/**
 * Sends a notification to one of five audiences. The scope id
 * (faculty_id / department_id / academic_level_id / student_id) must
 * already have been validated by sendNotificationSchema before this
 * is called — see src/lib/validations/grade.schema.ts.
 */
export async function sendNotification(
  universityId: string,
  input: SendNotificationInput,
  sentBy: string
) {
  const supabase = await createSupabaseServerClient();

  return supabase
    .from("notifications")
    .insert({
      university_id: universityId,
      title: input.title,
      body: input.body,
      audience: input.audience,
      faculty_id: input.audience === "faculty" ? input.faculty_id : null,
      department_id: input.audience === "department" ? input.department_id : null,
      academic_level_id: input.audience === "level" ? input.academic_level_id : null,
      student_id: input.audience === "student" ? input.student_id : null,
      sent_by: sentBy,
    })
    .select()
    .single();
}
