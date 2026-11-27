"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/clerk/current-actor";
import { writeAuditLog } from "@/lib/services/audit.service";
import type { ActionResult, University } from "@/types";

const updateUniversitySchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(2),
  name_en: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
  website: z.string().url().optional().or(z.literal("")),
});

export async function updateUniversity(input: z.infer<typeof updateUniversitySchema>): Promise<ActionResult<University>> {
  const actor = await requireRole("admin");
  const parsed = updateUniversitySchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "بيانات غير صحيحة" };

  const { id, ...updates } = parsed.data;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("universities").update(updates).eq("id", id).select().single();
  if (error) return { success: false, error: "تعذر تحديث بيانات الجامعة: " + error.message };

  await writeAuditLog({ universityId: id, actorClerkUserId: actor.clerkUserId, actorRole: actor.role, action: "university_updated", entityType: "universities", entityId: id });
  revalidatePath("/admin/settings");
  return { success: true, data };
}

// ── Semester actions ──────────────────────────────────────────────

const semesterSchema = z.object({
  university_id: z.string().uuid(),
  name: z.string().min(2),
  term: z.enum(["first", "second", "summer"]),
  academic_year: z.string().min(4),
  start_date: z.string(),
  end_date: z.string(),
  is_current: z.boolean().default(false),
});

export async function createSemester(input: z.infer<typeof semesterSchema>): Promise<ActionResult> {
  const actor = await requireRole("admin");
  const parsed = semesterSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "بيانات غير صحيحة" };

  const supabase = await createSupabaseServerClient();

  // If new semester is current, remove current flag from others first
  if (parsed.data.is_current) {
    await supabase.from("semesters")
      .update({ is_current: false })
      .eq("university_id", parsed.data.university_id);
  }

  const { error } = await supabase.from("semesters").insert(parsed.data);
  if (error) return { success: false, error: "تعذر إنشاء الفصل: " + error.message };

  revalidatePath("/admin/settings");
  return { success: true, data: undefined };
}

export async function setCurrentSemester(semesterId: string, universityId: string): Promise<ActionResult> {
  const actor = await requireRole("admin");
  const supabase = await createSupabaseServerClient();

  await supabase.from("semesters").update({ is_current: false }).eq("university_id", universityId);
  const { error } = await supabase.from("semesters").update({ is_current: true }).eq("id", semesterId);

  if (error) return { success: false, error: "تعذر تعيين الفصل الحالي: " + error.message };

  await writeAuditLog({ universityId, actorClerkUserId: actor.clerkUserId, actorRole: actor.role, action: "semester_set_current", entityType: "semesters", entityId: semesterId });
  revalidatePath("/admin/settings");
  revalidatePath("/home");
  return { success: true, data: undefined };
}
