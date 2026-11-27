import "server-only";

import { createServerClient } from "@supabase/ssr";
import { auth } from "@clerk/nextjs/server";
import type { Database } from "@/types/database.types";

/**
 * Supabase client for Server Components, Route Handlers, and Server
 * Actions. Passes the Clerk "supabase" JWT so RLS evaluates the
 * correct user identity.
 *
 * Safe when the "supabase" JWT template hasn't been created yet in
 * Clerk: getToken() returns null and we fall back to anon (tables
 * protected by RLS will return empty results, not crash).
 */
export async function createSupabaseServerClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      "SUPABASE_NOT_CONFIGURED: NEXT_PUBLIC_SUPABASE_URL or " +
        "NEXT_PUBLIC_SUPABASE_ANON_KEY is missing from .env.local"
    );
  }

  const { getToken } = await auth();

  return createServerClient<Database>(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() { return []; },
      setAll() {},
    },
    async accessToken() {
      try {
        return (await getToken({ template: "supabase" })) ?? null;
      } catch (_e) {
        // JWT template "supabase" not yet created in Clerk Dashboard.
        // Return null — queries will run as anon role.
        // Tables with RLS will return empty results (not crash).
        return null;
      }
    },
  });
}
