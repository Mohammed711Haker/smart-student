import "server-only";

import { redirect } from "next/navigation";
import { getCurrentActor } from "@/lib/clerk/current-actor";
import { getStudentProfileByClerkId } from "@/lib/services/student.service";
import type { StudentProfile } from "@/types";

/**
 * Resolves the signed-in Clerk user to their students row.
 *
 * Three possible outcomes:
 *  1. Profile found → return it. ✅
 *  2. Supabase not configured / tables don't exist → redirect /setup-required. 🔧
 *  3. Tables exist but no student row for this Clerk user → redirect /setup-required. 🔧
 *
 * This is the single point of failure for the student area, so every
 * failure mode is handled explicitly here rather than scattered across
 * layouts.
 */
export async function requireStudentProfile(): Promise<StudentProfile> {
  const actor = await getCurrentActor();

  let profile: StudentProfile | null = null;

  try {
    profile = await getStudentProfileByClerkId(actor.clerkUserId);
  } catch (err) {
    // Supabase URL missing, tables not created, or network error.
    // Log server-side but redirect to a helpful page client-side.
    console.error("[requireStudentProfile] Supabase error:", err);
    redirect("/setup-required");
  }

  if (!profile) {
    redirect("/setup-required");
  }

  return profile;
}
