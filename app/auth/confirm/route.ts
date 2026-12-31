import type { NextRequest } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Every link in our emails comes here. A good link signs the person in.
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const tokenHash = params.get("token_hash");
  const code = params.get("code");
  const isReset =
    params.get("for") === "reset" || params.get("type") === "recovery";

  const success = isReset ? "/reset-password" : "/hello";
  const supabase = await createClient();

  // Our own email templates send a token, which works in any browser.
  if (tokenHash) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: isReset ? "recovery" : "email",
    });
    if (!error) redirect(success);
    redirect(
      isReset ? "/forgot-password?notice=reset-link" : "/sign-in?notice=old-link",
    );
  }

  // Supabase's standard templates send a code, which only works in the browser
  // that asked for the email.
  if (code) {
    const flowId = params.get("sb_flow_id");
    const { error } = await supabase.auth.exchangeCodeForSession(
      code,
      flowId ? { flowId } : undefined,
    );
    if (!error) redirect(success);
  }

  if (isReset) redirect("/forgot-password?notice=reset-link");

  // In another browser the email is confirmed by now, but signing in is left.
  redirect(
    params.has("error") ? "/sign-in?notice=old-link" : "/sign-in?notice=confirmed",
  );
}
