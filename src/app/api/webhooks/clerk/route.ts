import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { Webhook } from "svix";
import type { WebhookEvent } from "@clerk/nextjs/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { writeAuditLog } from "@/lib/services/audit.service";

/**
 * Clerk → Supabase sync.
 *
 * Configure this endpoint in the Clerk Dashboard under
 * Webhooks > Add Endpoint:  https://yourapp.com/api/webhooks/clerk
 * Subscribed events: user.created, user.updated, user.deleted
 *
 * Flow for a new student:
 *   1. Student Affairs creates a `students` row via the admin UI with
 *      status + faculty/department/level but clerk_user_id = null,
 *      OR an invite flow creates the Clerk user first.
 *   2. When the Clerk user signs up with the same email, this webhook
 *      fires on user.created, finds the matching students row by
 *      email, and backfills students.clerk_user_id.
 *   3. This handler also pushes role + university_id into Clerk's
 *      publicMetadata, which is what populates the "supabase" JWT
 *      template's custom claims — this is how RLS's auth_role() /
 *      auth_university_id() helper functions get their data.
 */
export async function POST(req: Request) {
  const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json({ error: "Webhook secret not configured" }, { status: 500 });
  }

  const headerPayload = await headers();
  const svixId = headerPayload.get("svix-id");
  const svixTimestamp = headerPayload.get("svix-timestamp");
  const svixSignature = headerPayload.get("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    return NextResponse.json({ error: "Missing svix headers" }, { status: 400 });
  }

  const body = await req.text();
  const wh = new Webhook(webhookSecret);

  let event: WebhookEvent;
  try {
    event = wh.verify(body, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    }) as WebhookEvent;
  } catch (_e) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();

  switch (event.type) {
    case "user.created": {
      const { id: clerkUserId, email_addresses } = event.data;
      const primaryEmail = email_addresses.find(
        (e) => e.id === event.data.primary_email_address_id
      )?.email_address;

      if (!primaryEmail) break;

      // Match an existing pre-provisioned students row by email and
      // attach this Clerk identity to it.
      const { data: matchedStudent } = await supabase
        .from("students")
        .select("id, university_id, role")
        .eq("email", primaryEmail)
        .is("clerk_user_id", null)
        .maybeSingle();

      if (matchedStudent) {
        await supabase
          .from("students")
          .update({ clerk_user_id: clerkUserId })
          .eq("id", matchedStudent.id);

        await syncClerkPublicMetadata(clerkUserId, {
          role: matchedStudent.role,
          university_id: matchedStudent.university_id,
        });

        await writeAuditLog({
          actorClerkUserId: clerkUserId,
          actorName: primaryEmail,
          actorRole: matchedStudent.role,
          action: "clerk_account_linked",
          entityType: "students",
          entityId: matchedStudent.id,
        });
      }
      break;
    }

    case "user.updated": {
      // Keep publicMetadata in sync if role/university changed on the
      // students row independently of Clerk (e.g. promoted to staff).
      const clerkUserId = event.data.id;
      const { data: student } = await supabase
        .from("students")
        .select("role, university_id")
        .eq("clerk_user_id", clerkUserId)
        .maybeSingle();

      if (student) {
        await syncClerkPublicMetadata(clerkUserId, {
          role: student.role,
          university_id: student.university_id,
        });
      }
      break;
    }

    case "user.deleted": {
      const clerkUserId = event.data.id;
      if (clerkUserId) {
        await supabase
          .from("students")
          .update({ clerk_user_id: null })
          .eq("clerk_user_id", clerkUserId);
      }
      break;
    }

    default:
      break;
  }

  return NextResponse.json({ received: true });
}

async function syncClerkPublicMetadata(
  clerkUserId: string,
  metadata: { role: string; university_id: string }
) {
  const { clerkClient } = await import("@clerk/nextjs/server");
  const client = await clerkClient();
  await client.users.updateUserMetadata(clerkUserId, {
    publicMetadata: metadata,
  });
}
