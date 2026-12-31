import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Supabase for server code. It acts as the signed-in person, so the
// database's row-level security applies to everything it does.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Pages can't write cookies. proxy.ts renews the session instead.
          }
        },
      },
    },
  );
}
