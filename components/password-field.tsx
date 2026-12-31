"use client";

import { useState } from "react";
import { TextField } from "@/components/text-field";
import type { ActionResult } from "@/lib/types";

// A password box with a button that shows what was typed.
export function PasswordField({
  label,
  isNew,
  value,
  onChange,
  error,
}: {
  label: string;
  isNew: boolean;
  value: string;
  onChange: (value: string) => void;
  error: ActionResult;
}) {
  const [isShown, setIsShown] = useState(false);

  return (
    <TextField
      label={label}
      name="password"
      type={isShown ? "text" : "password"}
      autoComplete={isNew ? "new-password" : "current-password"}
      value={value}
      onChange={onChange}
      error={error}
      hint={isNew ? "At least 8 characters" : undefined}
      inside={(id) => (
        <button
          type="button"
          aria-label={isShown ? "Hide password" : "Show password"}
          aria-controls={id}
          onClick={() => setIsShown(!isShown)}
          className="absolute inset-y-0 right-1 min-w-16 cursor-pointer rounded-xl px-3 font-semibold underline underline-offset-4"
        >
          {isShown ? "Hide" : "Show"}
        </button>
      )}
    />
  );
}
