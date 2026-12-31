import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// These pages are for people who are signed out. Checking here, instead of in
// the pages, lets Netlify keep them ready-made, so they open much faster.
const SIGNED_OUT_PAGES = ["/", "/sign-in", "/sign-up"];

// Renews the session and passes the new cookies to both the page and the
// browser. It does not protect private pages: lib/auth.ts does that.
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          // These stop a CDN from caching one person's session for another.
          Object.entries(headers).forEach(([key, value]) =>
            response.headers.set(key, value),
          );
        },
      },
    },
  );

  // This call is what renews an expired session. Keep it.
  const { data } = await supabase.auth.getClaims();

  if (data?.claims && SIGNED_OUT_PAGES.includes(request.nextUrl.pathname)) {
    // Only for opening a page. The sign-up and sign-in forms send to it too.
    if (request.method === "GET") {
      const toToday = NextResponse.redirect(new URL("/today", request.url));
      response.cookies.getAll().forEach((cookie) => toToday.cookies.set(cookie));
      toToday.headers.set("cache-control", "private, no-store");
      return toToday;
    }
  }

  return response;
}
