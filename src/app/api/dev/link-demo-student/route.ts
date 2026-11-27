import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * DEV-ONLY route: links the currently signed-in Clerk user to the
 * demo student row created by seed.sql.
 *
 * This bypasses the webhook (which requires ngrok/a public URL) so
 * you can test the full student UI immediately in local dev.
 *
 * DISABLED automatically in production (NODE_ENV check).
 *
 * Usage (once logged in to the app):
 *   fetch('/api/dev/link-demo-student').then(r => r.json()).then(console.log)
 *   — or open http://localhost:3000/api/dev/link-demo-student in the browser
 *
 * Then refresh the page and you'll be fully inside the student dashboard.
 */
export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available in production" }, { status: 404 });
  }

  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const clerkUser = await currentUser();
  const primaryEmail = clerkUser?.emailAddresses?.find(
    (e) => e.id === clerkUser.primaryEmailAddressId
  )?.emailAddress;

  let supabase;
  try {
    supabase = createSupabaseAdminClient();
  } catch (err) {
    return NextResponse.json({
      error: "Supabase not configured. Check SUPABASE_SERVICE_ROLE_KEY in .env.local",
      details: err instanceof Error ? err.message : "Unknown error",
    }, { status: 500 });
  }

  // Try to find a matching student by email first
  if (primaryEmail) {
    const { data: byEmail } = await supabase
      .from("students")
      .select("id, full_name, student_number, role, university_id")
      .eq("email", primaryEmail)
      .maybeSingle();

    if (byEmail) {
      await supabase
        .from("students")
        .update({ clerk_user_id: userId })
        .eq("id", byEmail.id);

      // Also set Clerk publicMetadata
      try {
        const { clerkClient } = await import("@clerk/nextjs/server");
        const client = await clerkClient();
        await client.users.updateUserMetadata(userId, {
          publicMetadata: {
            role: byEmail.role,
            university_id: byEmail.university_id,
          },
        });
      } catch (_e) {
        // Metadata sync failed — not critical for local dev
      }

      return NextResponse.json({
        success: true,
        message: `✅ Linked to existing student: ${byEmail.full_name} (${byEmail.student_number})`,
        redirect: "/home",
      });
    }
  }

  // Fallback: link to the demo student from seed.sql
  const { data: demoStudent } = await supabase
    .from("students")
    .select("id, full_name, student_number, role, university_id, clerk_user_id")
    .is("clerk_user_id", null)
    .limit(1)
    .single();

  if (!demoStudent) {
    return NextResponse.json({
      error: "No available student records found.",
      hint: "Run the seed.sql file in Supabase SQL Editor first, then try again.",
    }, { status: 404 });
  }

  await supabase
    .from("students")
    .update({ clerk_user_id: userId })
    .eq("id", demoStudent.id);

  try {
    const { clerkClient } = await import("@clerk/nextjs/server");
    const client = await clerkClient();
    await client.users.updateUserMetadata(userId, {
      publicMetadata: {
        role: demoStudent.role,
        university_id: demoStudent.university_id,
      },
    });
  } catch (_e) {
    // Metadata sync is best-effort in dev
  }

  return NextResponse.json({
    success: true,
    message: `✅ Linked to demo student: ${demoStudent.full_name} (${demoStudent.student_number})`,
    note: "Refresh the page or go to /home to see the dashboard.",
    redirect: "/home",
  });
}
