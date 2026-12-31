import "server-only";
import { createClient } from "@supabase/supabase-js";

// Supabase with the secret key, which skips row-level security. Use it only to
// create decks and quests, update decks, and count decks for the limits.
// It carries no session, because a session would put that person's rules back.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
