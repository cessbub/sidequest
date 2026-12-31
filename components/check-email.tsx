"use client";

import { type ReactNode, useActionState, useEffect, useRef } from "react";
import { ActionMessage } from "@/components/action-message";
import { SubmitButton } from "@/components/submit-button";
import { tryAction } from "@/lib/try-action";
import type { ActionResult } from "@/lib/types";

// Takes the place of a form once an email is on its way.
export function CheckEmail({
  email,
  children,
  resend,
  onBack,
}: {
  email: string;
  children: ReactNode;
  resend: () => Promise<ActionResult>;
  onBack: () => void;
}) {
  const [result, sendAgain, isSending] = useActionState(
    () => tryAction(resend),
    null,
  );

  // The form this replaced had the focus.
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);

  return (
    <div className="arrive mt-8 space-y-5">
      <h2 ref={headingRef} tabIndex={-1} className="text-3xl">
        Check your email
      </h2>
      <p className="break-words">
        {children} <span className="font-bold">{email}</span>. If it
        isn&apos;t there in a few minutes, look in your spam folder.
      </p>
      <form
        action={sendAgain}
        className="flex flex-wrap items-center gap-x-6 gap-y-2"
      >
        <SubmitButton isPending={isSending} pendingLabel="Sending...">
          Send it again
        </SubmitButton>
        <button type="button" onClick={onBack} className="text-link">
          Use a different email
        </button>
      </form>
      {result?.checkEmail ? (
        <p role="status" className="font-semibold">
          Sent again.
        </p>
      ) : (
        <ActionMessage result={result} />
      )}
    </div>
  );
}
