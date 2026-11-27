"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/clerk/current-actor";
import { writeAuditLog } from "@/lib/services/audit.service";
import {
  createCourseSchema,
  updateCourseSchema,
  type CreateCourseInput,
  type UpdateCourseInput,
} from "@/lib/validations/academic.schema";
import type { ActionResult, Course } from "@/types";

export async function createCourse(input: CreateCourseInput): Promise<ActionResult<Course>> {
  const actor = await requireRole("student_affairs", "admin");
  const parsed = createCourseSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "بيانات غير صحيحة", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("courses").insert(parsed.data).select().single();

  if (error) {
    if (error.code === "23505") {
      return { success: false, error: "رمز المقرر مستخدم بالفعل" };
    }
    return { success: false, error: "تعذر إنشاء المقرر: " + error.message };
  }

  await writeAuditLog({
    universityId: data.university_id,
    actorClerkUserId: actor.clerkUserId,
    actorRole: actor.role,
    action: "course_created",
    entityType: "courses",
    entityId: data.id,
    afterData: data,
  });

  revalidatePath("/admin/courses");
  return { success: true, data };
}

export async function updateCourse(input: UpdateCourseInput): Promise<ActionResult<Course>> {
  const actor = await requireRole("student_affairs", "admin");
  const parsed = updateCourseSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "بيانات غير صحيحة", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { id, ...updates } = parsed.data;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("courses").update(updates).eq("id", id).select().single();

  if (error) {
    return { success: false, error: "تعذر تحديث المقرر: " + error.message };
  }

  await writeAuditLog({
    universityId: data.university_id,
    actorClerkUserId: actor.clerkUserId,
    actorRole: actor.role,
    action: "course_updated",
    entityType: "courses",
    entityId: data.id,
    afterData: data,
  });

  revalidatePath("/admin/courses");
  return { success: true, data };
}

export async function deleteCourse(courseId: string): Promise<ActionResult> {
  const actor = await requireRole("admin");
  const supabase = await createSupabaseServerClient();

  const { data: before } = await supabase.from("courses").select("*").eq("id", courseId).single();
  const { error } = await supabase.from("courses").delete().eq("id", courseId);

  if (error) {
    return { success: false, error: "تعذر حذف المقرر. تأكد من عدم وجود جداول أو درجات مرتبطة به." };
  }

  await writeAuditLog({
    universityId: before?.university_id ?? null,
    actorClerkUserId: actor.clerkUserId,
    actorRole: actor.role,
    action: "course_deleted",
    entityType: "courses",
    entityId: courseId,
    beforeData: before ?? null,
  });

  revalidatePath("/admin/courses");
  return { success: true, data: undefined };
}
