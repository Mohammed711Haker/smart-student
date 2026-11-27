import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Activity } from "@/types";

export async function getPublishedActivities(
  universityId?: string,
  limit = 30
): Promise<Activity[]> {
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("activities")
    .select("*")
    .eq("is_published", true)
    .order("start_date", { ascending: true })
    .limit(limit);

  if (universityId) query = query.eq("university_id", universityId);

  const { data, error } = await query;

  if (error) {
    console.error("[activity.service] getPublishedActivities failed:", error.message);
    return [];
  }

  return data ?? [];
}

export async function getAllActivitiesForStaff(
  universityId?: string
): Promise<Activity[]> {
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("activities")
    .select("*")
    .order("start_date", { ascending: false });

  if (universityId) query = query.eq("university_id", universityId);

  const { data, error } = await query;

  if (error) {
    console.error("[activity.service] getAllActivitiesForStaff failed:", error.message);
    return [];
  }

  return data ?? [];
}
