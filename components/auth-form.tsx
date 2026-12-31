"use client";

import Link from "next/link";
import { useState } from "react";
import { resendConfirmation, signIn, signUp } from "@/app/actions/auth";
import { ActionMessage } from "@/components/action-message";
import { CheckEmail } from "@/components/check-email";
import { EmailField } from "@/components/email-field";
import { PasswordField } from "@/components/password-field";
import { SubmitButton } from "@/components/submit-button";
import { useFormAction } from "@/lib/use-form-action";

export function AuthForm({
  mode,
  notice = null,
}: {
  mode: "sign-up" | "sign-in";
  notice?: string | null;
}) {
  const isSignUp = mode === "sign-up";
  const [isWaiting, setIsWaiting] = useState(false);
  const form = useFormAction(
    async (previous, formData) => {
      const next = await (isSignUp ? signUp : signIn)(previous, formData);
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
    <form action={form.run} noValidate className="mt-8 space-y-5">
      <EmailField
        value={email}
        onChange={(value) => {
          setEmail(value);
          form.onEdit();
        }}
        error={form.errorFor("email")}
      />
      <div>
        <PasswordField
          label="Password"
          isNew={isSignUp}
          value={password}
          onChange={(value) => {
            setPassword(value);
            form.onEdit();
          }}
          error={form.errorFor("password")}
        />
        {!isSignUp && (
          <Link href="/forgot-password" className="text-link">
            Forgot your password?
          </Link>
        )}
      </div>

      <ActionMessage result={form.formError} />

      <SubmitButton
        isPending={form.isPending}
        pendingLabel={isSignUp ? "Signing up..." : "Signing in..."}
        className="button w-full sm:w-auto"
      >
        {isSignUp ? "Sign up" : "Sign in"}
      </SubmitButton>
    </form>
  );
}
