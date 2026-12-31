"use client";

import { useState } from "react";
import { requestReset } from "@/app/actions/auth";
import { ActionMessage } from "@/components/action-message";
import { CheckEmail } from "@/components/check-email";
import { EmailField } from "@/components/email-field";
import { SubmitButton } from "@/components/submit-button";
import { useFormAction } from "@/lib/use-form-action";

export function ForgotForm({ notice }: { notice: string | null }) {
  const [email, setEmail] = useState("");
  const [isWaiting, setIsWaiting] = useState(false);
  const form = useFormAction(
    async (previous, formData) => {
      const next = await requestReset(previous, formData);
      setIsWaiting(Boolean(next?.checkEmail));
      return next?.checkEmail ? null : next;
    },
    notice ? { message: notice } : null,
  );

  if (isWaiting) {
    return (
      <CheckEmail
        email={email}
        resend={() => {
          const formData = new FormData();
          formData.set("email", email);
          return requestReset(null, formData);
        }}
        onBack={() => setIsWaiting(false)}
      >
        If there&apos;s an account for this email, a link to choose a new
        password is on its way to
      </CheckEmail>
    );
  }

  return (
    <form action={form.run} noValidate className="mt-8 space-y-5">
      <p>Enter your email, and we&apos;ll send you a link to choose a new one.</p>
      <EmailField
        value={email}
        onChange={(value) => {
          setEmail(value);
          form.onEdit();
        }}
        error={form.errorFor("email")}
      />
      <ActionMessage result={form.formError} />
      <SubmitButton
        isPending={form.isPending}
        pendingLabel="Sending..."
        className="button w-full sm:w-auto"
      >
        Send the link
      </SubmitButton>
    </form>
  );
}
