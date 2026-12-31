"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { resendConfirmation, signIn, signUp } from "@/app/actions/auth";
import { ActionMessage } from "@/components/action-message";
import { CheckEmail } from "@/components/check-email";
import { EmailField } from "@/components/email-field";
import { PasswordField } from "@/components/password-field";
import { tryAction } from "@/lib/try-action";
import type { ActionResult } from "@/lib/types";

export function AuthForm({
  mode,
  notice = null,
}: {
  mode: "sign-up" | "sign-in";
  notice?: string | null;
}) {
  const isSignUp = mode === "sign-up";
  const [isWaiting, setIsWaiting] = useState(false);
  const [result, formAction, isPending] = useActionState(
    async (previous: ActionResult, formData: FormData) => {
      const next = await tryAction(() =>
        (isSignUp ? signUp : signIn)(previous, formData),
      );
      setIsWaiting(Boolean(next?.checkEmail));
      return next?.checkEmail ? null : next;
    },
    notice ? { message: notice } : null,
  );

  // React clears a form after its action runs. Keeping the values here means
  // people don't have to type everything again after a mistake.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  if (isWaiting) {
    return (
      <CheckEmail
        email={email}
        resend={() => resendConfirmation(email)}
        onBack={() => setIsWaiting(false)}
      >
        Open the link we sent to finish setting up your account. It went to
      </CheckEmail>
    );
  }

  return (
    // noValidate: our own messages show instead of the browser's.
    <form action={formAction} noValidate className="mt-8 space-y-5">
      <EmailField value={email} onChange={setEmail} />
      <div>
        <PasswordField
          label="Password"
          isNew={isSignUp}
          value={password}
          onChange={setPassword}
        />
        {!isSignUp && (
          <Link href="/forgot-password" className="text-link">
            Forgot your password?
          </Link>
        )}
      </div>

      <ActionMessage result={result} />

      <button type="submit" disabled={isPending} className="button">
        {isSignUp
          ? isPending
            ? "Signing up..."
            : "Sign up"
          : isPending
            ? "Signing in..."
            : "Sign in"}
      </button>
    </form>
  );
}
