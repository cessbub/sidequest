"use client";

import { useActionState, useState } from "react";
import { resetPassword } from "@/app/actions/auth";
import { ActionMessage } from "@/components/action-message";
import { PasswordField } from "@/components/password-field";
import { tryAction } from "@/lib/try-action";
import type { ActionResult } from "@/lib/types";

export function ResetForm() {
  const [password, setPassword] = useState("");
  const [result, formAction, isPending] = useActionState(
    (previous: ActionResult, formData: FormData) =>
      tryAction(() => resetPassword(previous, formData)),
    null,
  );

  return (
    <form action={formAction} noValidate className="mt-8 space-y-5">
      <PasswordField
        label="New password"
        isNew
        value={password}
        onChange={setPassword}
      />
      <ActionMessage result={result} />
      <button type="submit" disabled={isPending} className="button">
        {isPending ? "Saving..." : "Save new password"}
      </button>
    </form>
  );
}
