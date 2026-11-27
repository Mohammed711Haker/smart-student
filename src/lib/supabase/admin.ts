import "server-only";

import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

/**
 * Service-role Supabase client. BYPASSES ROW LEVEL SECURITY.
 *
 * Restricted to:
 *   1. audit_logs writes  (src/lib/services/audit.service.ts)
 *   2. Clerk webhook sync (src/app/api/webhooks/clerk/route.ts)
 *   3. Card verification  (src/app/api/verify-card/route.ts)
 *
 * NEVER import into Client Components or expose to the browser.
 */
export function createSupabaseAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      "SUPABASE_NOT_CONFIGURED: Missing NEXT_PUBLIC_SUPABASE_URL or " +
        "SUPABASE_SERVICE_ROLE_KEY in .env.local"
    );
  }

  return createClient<Database>(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
