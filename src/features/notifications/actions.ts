"use server";

import { revalidatePath } from "next/cache";
import { requireRole, getCurrentActor } from "@/lib/clerk/current-actor";
import { writeAuditLog } from "@/lib/services/audit.service";
import {
  sendNotification as sendNotificationInDb,
  markNotificationRead as markNotificationReadInDb,
} from "@/lib/services/notification.service";
import { getStudentProfileByClerkId } from "@/lib/services/student.service";
import { sendNotificationSchema, type SendNotificationInput } from "@/lib/validations/notification.schema";
import type { ActionResult, Notification } from "@/types";

export async function sendNotificationAction(
  input: SendNotificationInput,
  universityId: string
): Promise<ActionResult<Notification>> {
  const actor = await requireRole("student_affairs", "admin");

  const parsed = sendNotificationSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "بيانات غير صحيحة", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { data, error } = await sendNotificationInDb(universityId, parsed.data, actor.clerkUserId);

  if (error || !data) {
    return { success: false, error: "تعذر إرسال الإشعار: " + (error?.message ?? "خطأ غير معروف") };
  }

  await writeAuditLog({
    universityId,
    actorClerkUserId: actor.clerkUserId,
    actorRole: actor.role,
    action: "notification_sent",
    entityType: "notifications",
    entityId: data.id,
    afterData: data,
  });

  revalidatePath("/admin/notifications");
  return { success: true, data };
}

export async function markNotificationReadAction(notificationId: string): Promise<ActionResult> {
  const actor = await getCurrentActor();
  const profile = await getStudentProfileByClerkId(actor.clerkUserId);

  if (!profile) {
    return { success: false, error: "تعذر العثور على بيانات الطالب" };
  }

  const { error } = await markNotificationReadInDb(notificationId, profile.id);

  if (error) {
    return { success: false, error: "تعذر تحديث حالة القراءة: " + error.message };
  }

  revalidatePath("/notifications");
  return { success: true, data: undefined };
}
