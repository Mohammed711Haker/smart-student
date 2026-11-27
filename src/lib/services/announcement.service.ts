import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Announcement } from "@/types";

export async function getPublishedAnnouncements(
  universityId?: string,
  limit = 20
): Promise<Announcement[]> {
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("announcements")
    .select("*")
    .eq("status", "published")
    .order("is_pinned", { ascending: false })
    .order("published_at", { ascending: false })
    .limit(limit);

  if (universityId) query = query.eq("university_id", universityId);

  const { data, error } = await query;

  if (error) {
    console.error("[announcement.service] getPublishedAnnouncements failed:", error.message);
    return [];
  }

  return data ?? [];
}

/** Used for the home-page banner — the single most relevant pinned/published announcement. */
export async function getFeaturedAnnouncement(
  universityId?: string
): Promise<Announcement | null> {
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("announcements")
    .select("*")
    .eq("status", "published")
    .order("is_pinned", { ascending: false })
    .order("published_at", { ascending: false })
    .limit(1);

  if (universityId) query = query.eq("university_id", universityId);

  const { data, error } = await query.maybeSingle();

  if (error) {
    console.error("[announcement.service] getFeaturedAnnouncement failed:", error.message);
    return null;
  }

  return data;
}

export async function getAllAnnouncementsForStaff(
  universityId?: string
): Promise<Announcement[]> {
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("announcements")
    .select("*")
    .order("created_at", { ascending: false });

  if (universityId) query = query.eq("university_id", universityId);

  const { data, error } = await query;

  if (error) {
    console.error("[announcement.service] getAllAnnouncementsForStaff failed:", error.message);
    return [];
  }

  return data ?? [];
}
