"use client";

import { TextField } from "@/components/text-field";
import type { ActionResult } from "@/lib/types";

export function EmailField(props: {
  value: string;
  onChange: (value: string) => void;
  error: ActionResult;
}) {
  return (
    <TextField
      label="Email"
      name="email"
      type="email"
      autoComplete="email"
      {...props}
    />
  );
}
