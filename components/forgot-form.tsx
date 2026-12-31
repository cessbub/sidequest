"use client";

import { useActionState, useState } from "react";
import { requestReset } from "@/app/actions/auth";
import { ActionMessage } from "@/components/action-message";
import { CheckEmail } from "@/components/check-email";
import { EmailField } from "@/components/email-field";
import { tryAction } from "@/lib/try-action";
import type { ActionResult } from "@/lib/types";

export function ForgotForm({ notice }: { notice: string | null }) {
  const [email, setEmail] = useState("");
  const [isWaiting, setIsWaiting] = useState(false);
  const [result, formAction, isPending] = useActionState(
    async (previous: ActionResult, formData: FormData) => {
      const next = await tryAction(() => requestReset(previous, formData));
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
    <form action={formAction} noValidate className="mt-8 space-y-5">
      <p>Enter your email, and we&apos;ll send you a link to choose a new one.</p>
      <EmailField value={email} onChange={setEmail} />
      <ActionMessage result={result} />
      <button type="submit" disabled={isPending} className="button">
        {isPending ? "Sending..." : "Send the link"}
      </button>
    </form>
  );
}
