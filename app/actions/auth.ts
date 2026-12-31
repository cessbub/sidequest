"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/types";

const SOMETHING_ELSE = "That didn't work. Please try again.";

const CHECK_EMAIL = "Please check the email address and try again.";
const SHORT_PASSWORD = "Please use at least 8 characters for your password.";
const CONFIRM_AGE = "Please confirm that you're 18 or older to sign up.";

const signUpSchema = z.object({
  email: z.string(CHECK_EMAIL).trim().pipe(z.email(CHECK_EMAIL)),
  password: z.string(SHORT_PASSWORD).min(8, SHORT_PASSWORD),
  adult: z.literal("on", CONFIRM_AGE),
});

const signInSchema = z.object({
  email: z.string().trim(),
  password: z.string(),
});

export async function signUp(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const input = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!input.success) {
    return { message: input.error.issues[0].message };
  }

  // The age answer is checked above and never stored.
  const { email, password } = input.data;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password });

  if (error) {
    if (error.code === "user_already_exists" || error.code === "email_exists") {
      return {
        message: "That email already has an account.",
        link: { href: "/sign-in", label: "Sign in instead." },
      };
    }
    if (error.code === "email_address_invalid") {
      return { message: CHECK_EMAIL };
    }
    console.error("signUp failed:", error.code);
    return { message: SOMETHING_ELSE };
  }

  if (!data.session) {
    console.error("signUp made no session. Is Confirm Email off in Supabase?");
    return { message: SOMETHING_ELSE };
  }

  redirect("/today");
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
    console.error("signIn failed:", error.code);
    return { message: SOMETHING_ELSE };
  }

  redirect("/today");
}

export async function signOut() {
  const supabase = await createClient();
  // "local" signs out this browser only, not the person's other devices.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}
