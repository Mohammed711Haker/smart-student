"use client";

import { createBrowserClient } from "@supabase/ssr";
import { useSession } from "@clerk/nextjs";
import { useMemo } from "react";
import type { Database } from "@/types/database.types";

/**
 * Hook returning a Supabase client for use inside Client Components.
 * Every request is signed with the current Clerk session token, so
 * RLS policies (auth_clerk_user_id(), auth_role(), ...) evaluate
 * against the signed-in user automatically.
 *
 * Prefer fetching data in Server Components / Server Actions wherever
 * possible (see src/lib/supabase/server.ts) — reach for this hook only
 * when a Client Component genuinely needs to query directly (e.g. a
 * live-updating widget).
 */
export function useSupabaseClient() {
  const { session } = useSession();

  return useMemo(() => {
    return createBrowserClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        async accessToken() {
          return (await session?.getToken({ template: "supabase" })) ?? null;
        },
      }
    );
  }, [session]);
}
