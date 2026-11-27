import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * Public card-verification endpoint. The QR code on a student's
 * electronic card encodes a URL to this route with the student's id,
 * so anyone scanning the card (e.g. campus security) gets a simple
 * valid/invalid + name/photo confirmation without needing to sign in.
 *
 * Uses the admin client deliberately: this is the one legitimate
 * public read that must work for an unauthenticated scanner, and it
 * returns only the minimal non-sensitive fields needed for visual
 * identity verification — never GPA, payments, grades, etc.
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const studentId = searchParams.get("id");

  if (!studentId) {
    return NextResponse.json({ valid: false, error: "missing id" }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { data: student, error } = await supabase
    .from("students")
    .select("full_name, student_number, status, profile_image_url, faculty_id")
    .eq("id", studentId)
    .maybeSingle();

  if (error || !student) {
    return NextResponse.json({ valid: false }, { status: 404 });
  }

  return NextResponse.json({
    valid: student.status === "active",
    full_name: student.full_name,
    student_number: student.student_number,
    status: student.status,
    profile_image_url: student.profile_image_url,
  });
}
