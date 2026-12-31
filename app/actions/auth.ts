"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { SOMETHING_ELSE } from "@/lib/messages";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/types";

const CHECK_EMAIL = "Please check the email address and try again.";
const SHORT_PASSWORD = "Please use at least 8 characters for your password.";

const TOO_MANY_EMAILS =
  "We can't send another email just yet. Please wait a few minutes and try again.";
const SAME_PASSWORD = "That's your current password. Please choose a new one.";
const CHECK_INBOX = { message: "", checkEmail: true };

const emailSchema = z.string(CHECK_EMAIL).trim().pipe(z.email(CHECK_EMAIL));
const newPasswordSchema = z
  .string(SHORT_PASSWORD)
  .min(8, SHORT_PASSWORD)
  .max(72, "Please use at most 72 characters for your password.");

const signUpSchema = z.object({
  email: emailSchema,
  password: newPasswordSchema,
});

const signInSchema = z.object({
  email: z.string().trim(),
  password: z.string(),
});

// Where the links in our emails lead. Supabase only accepts our own site.
async function confirmUrl(purpose: "sign-up" | "reset") {
  const origin = (await headers()).get("origin");
  return `${origin}/auth/confirm?for=${purpose}`;
}

export async function signUp(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const input = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!input.success) {
    const { message, path } = input.error.issues[0];
    return { message, field: String(path[0]) };
  }

  const { email, password } = input.data;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: await confirmUrl("sign-up") },
  });

  if (error) {
    if (error.code === "user_already_exists" || error.code === "email_exists") {
      return {
        message: "That email already has an account.",
        field: "email",
        link: { href: "/sign-in", label: "Sign in instead." },
      };
    }
    if (error.code === "email_address_invalid") {
      return { message: CHECK_EMAIL, field: "email" };
    }
    if (error.code === "over_email_send_rate_limit") {
      return { message: TOO_MANY_EMAILS };
    }
    console.error("signUp failed:", error.code);
    return { message: SOMETHING_ELSE };
  }

  // With Confirm Email on, there is no session until the link is opened. An
  // email that already has an account gets the same answer, so nobody can use
  // this page to find out who has one.
  if (!data.session) return CHECK_INBOX;

  redirect("/hello");
}

export async function signIn(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const input = signInSchema.safeParse(Object.fromEntries(formData));
  if (!input.success) {
    return { message: SOMETHING_ELSE };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(input.data);

  if (error) {
    if (
      error.code === "invalid_credentials" ||
      error.code === "validation_failed"
    ) {
      return { message: "That email and password don't match. Try again." };
    }
    if (error.code === "email_not_confirmed") return CHECK_INBOX;
    console.error("signIn failed:", error.code);
    return { message: SOMETHING_ELSE };
  }

  redirect("/today");
}

export async function resendConfirmation(email: string): Promise<ActionResult> {
  const input = emailSchema.safeParse(email);
  if (!input.success) return { message: CHECK_EMAIL, field: "email" };

  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: input.data,
    options: { emailRedirectTo: await confirmUrl("sign-up") },
  });
  return emailResult("resendConfirmation", error);
}

export async function requestReset(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const input = emailSchema.safeParse(formData.get("email"));
  if (!input.success) return { message: CHECK_EMAIL, field: "email" };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(input.data, {
    redirectTo: await confirmUrl("reset"),
  });
  return emailResult("requestReset", error);
}

// The answer is the same whether or not the email has an account.
function emailResult(
  action: string,
  error: { code?: string } | null,
): ActionResult {
  if (!error) return CHECK_INBOX;
  if (error.code === "over_email_send_rate_limit") {
    return { message: TOO_MANY_EMAILS };
  }
  console.error(`${action} failed:`, error.code);
  return { message: SOMETHING_ELSE };
}

export async function resetPassword(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  // The link in the email has already signed the person in.
  const { supabase } = await requireUser();
  const input = newPasswordSchema.safeParse(formData.get("password"));
  if (!input.success) {
    return { message: input.error.issues[0].message, field: "password" };
  }

  const { error } = await supabase.auth.updateUser({ password: input.data });
  if (error) {
    if (error.code === "same_password") {
      return { message: SAME_PASSWORD, field: "password" };
    }
    if (error.code === "weak_password") {
      return { message: SHORT_PASSWORD, field: "password" };
    }
    console.error("resetPassword failed:", error.code);
    return { message: SOMETHING_ELSE };
  }

  // Anyone who knew the old password is signed out everywhere else.
  await supabase.auth.signOut({ scope: "others" });
  redirect("/today");
}

export async function signOut() {
  const supabase = await createClient();
  // "local" signs out this browser only, not the person's other devices.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}
