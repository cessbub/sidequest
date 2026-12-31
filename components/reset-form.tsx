"use client";

import { useState } from "react";
import { resetPassword } from "@/app/actions/auth";
import { ActionMessage } from "@/components/action-message";
import { PasswordField } from "@/components/password-field";
import { SubmitButton } from "@/components/submit-button";
import { useFormAction } from "@/lib/use-form-action";

export function ResetForm() {
  const [password, setPassword] = useState("");
  const form = useFormAction(resetPassword);

  return (
    <form action={form.run} noValidate className="mt-8 space-y-5">
      <PasswordField
        label="New password"
        isNew
        value={password}
        onChange={(value) => {
          setPassword(value);
          form.onEdit();
        }}
        error={form.errorFor("password")}
      />
      <ActionMessage result={form.formError} />
      <SubmitButton
        isPending={form.isPending}
        pendingLabel="Saving..."
        className="button w-full sm:w-auto"
      >
        Save new password
      </SubmitButton>
    </form>
  );
}
