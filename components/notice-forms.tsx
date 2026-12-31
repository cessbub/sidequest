"use client";

import { useSearchParams } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { ForgotForm } from "@/components/forgot-form";
import { authNotice } from "@/lib/auth-notices";

// These read the message key from the address in the browser, so the pages
// around them can be ready-made.
export function SignInWithNotice() {
  const notice = authNotice(useSearchParams().get("notice"));
  return <AuthForm mode="sign-in" notice={notice} />;
}

export function ForgotWithNotice() {
  return <ForgotForm notice={authNotice(useSearchParams().get("notice"))} />;
}
