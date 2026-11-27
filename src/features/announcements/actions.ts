"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/clerk/current-actor";
import { writeAuditLog } from "@/lib/services/audit.service";
import type { ActionResult, Announcement, Activity } from "@/types";

// ──────────────────────────────────────────────
// ANNOUNCEMENTS
// ──────────────────────────────────────────────

const announcementSchema = z.object({
  university_id: z.string().uuid(),
  title: z.string().min(3, "العنوان مطلوب"),
  body: z.string().min(3, "النص مطلوب"),
  status: z.enum(["draft", "published", "archived"]).default("published"),
  is_pinned: z.boolean().default(false),
});

export type AnnouncementInput = z.infer<typeof announcementSchema>;

export async function createAnnouncement(input: AnnouncementInput): Promise<ActionResult<Announcement>> {
  const actor = await requireRole("student_affairs", "admin");
  const parsed = announcementSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "بيانات غير صحيحة" };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("announcements")
    .insert({ ...parsed.data, published_at: parsed.data.status === "published" ? new Date().toISOString() : null, created_by: actor.clerkUserId })
    .select().single();

  if (error) return { success: false, error: "تعذر نشر الإعلان: " + error.message };

  await writeAuditLog({ universityId: data.university_id, actorClerkUserId: actor.clerkUserId, actorRole: actor.role, action: "announcement_created", entityType: "announcements", entityId: data.id });
  revalidatePath("/admin/announcements");
  revalidatePath("/announcements");
  return { success: true, data };
}

export async function updateAnnouncement(id: string, input: Partial<AnnouncementInput>): Promise<ActionResult<Announcement>> {
  const actor = await requireRole("student_affairs", "admin");
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("announcements").update(input).eq("id", id).select().single();
  if (error) return { success: false, error: "تعذر تحديث الإعلان: " + error.message };

  await writeAuditLog({ universityId: data.university_id, actorClerkUserId: actor.clerkUserId, actorRole: actor.role, action: "announcement_updated", entityType: "announcements", entityId: data.id });
  revalidatePath("/admin/announcements");
  revalidatePath("/announcements");
  return { success: true, data };
}

export async function deleteAnnouncement(id: string): Promise<ActionResult> {
  const actor = await requireRole("student_affairs", "admin");
  const supabase = await createSupabaseServerClient();
  const { data: before } = await supabase.from("announcements").select("university_id").eq("id", id).single();
  const { error } = await supabase.from("announcements").delete().eq("id", id);
  if (error) return { success: false, error: "تعذر حذف الإعلان: " + error.message };

  await writeAuditLog({ universityId: before?.university_id ?? null, actorClerkUserId: actor.clerkUserId, actorRole: actor.role, action: "announcement_deleted", entityType: "announcements", entityId: id });
  revalidatePath("/admin/announcements");
  return { success: true, data: undefined };
}

// ──────────────────────────────────────────────
// ACTIVITIES
// ──────────────────────────────────────────────

const activitySchema = z.object({
  university_id: z.string().uuid(),
  title: z.string().min(3, "العنوان مطلوب"),
  description: z.string().optional(),
  category: z.enum(["event", "workshop", "competition", "seminar"]),
  location: z.string().optional(),
  start_date: z.string(),
  end_date: z.string().optional(),
  start_time: z.string().optional(),
  is_published: z.boolean().default(true),
});

export type ActivityInput = z.infer<typeof activitySchema>;

export async function createActivity(input: ActivityInput): Promise<ActionResult<Activity>> {
  const actor = await requireRole("student_affairs", "admin");
  const parsed = activitySchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "بيانات غير صحيحة" };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("activities")
    .insert({ ...parsed.data, created_by: actor.clerkUserId })
    .select().single();

  if (error) return { success: false, error: "تعذر إنشاء النشاط: " + error.message };

  await writeAuditLog({ universityId: data.university_id, actorClerkUserId: actor.clerkUserId, actorRole: actor.role, action: "activity_created", entityType: "activities", entityId: data.id });
  revalidatePath("/admin/activities");
  revalidatePath("/activities");
  return { success: true, data };
}

export async function updateActivity(id: string, input: Partial<ActivityInput>): Promise<ActionResult<Activity>> {
  const actor = await requireRole("student_affairs", "admin");
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("activities").update(input).eq("id", id).select().single();
  if (error) return { success: false, error: "تعذر تحديث النشاط: " + error.message };

  await writeAuditLog({ universityId: data.university_id, actorClerkUserId: actor.clerkUserId, actorRole: actor.role, action: "activity_updated", entityType: "activities", entityId: data.id });
  revalidatePath("/admin/activities");
  revalidatePath("/activities");
  return { success: true, data };
}

export async function deleteActivity(id: string): Promise<ActionResult> {
  const actor = await requireRole("student_affairs", "admin");
  const supabase = await createSupabaseServerClient();
  const { data: before } = await supabase.from("activities").select("university_id").eq("id", id).single();
  const { error } = await supabase.from("activities").delete().eq("id", id);
  if (error) return { success: false, error: "تعذر حذف النشاط: " + error.message };

  await writeAuditLog({ universityId: before?.university_id ?? null, actorClerkUserId: actor.clerkUserId, actorRole: actor.role, action: "activity_deleted", entityType: "activities", entityId: id });
  revalidatePath("/admin/activities");
  return { success: true, data: undefined };
}
