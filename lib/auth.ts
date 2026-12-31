import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// The shared session check. Private pages and actions call this first.
// getClaims() checks the session's signature; getSession() would not.
export async function requireUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    redirect("/sign-in");
  }

  return { supabase, userId: data.claims.sub };
}

// For the welcome page, which sends signed-in people to Today.
export async function isSignedIn() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  return !error && Boolean(data?.claims);
}
