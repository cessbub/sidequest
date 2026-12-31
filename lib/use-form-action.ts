"use client";

import { useActionState, useState } from "react";
import { tryAction } from "@/lib/try-action";
import type { ActionResult } from "@/lib/types";

// A form's action, with its message sorted by where it belongs: beside one
// field, or with the form as a whole.
export function useFormAction(
  action: (previous: ActionResult, formData: FormData) => Promise<ActionResult>,
  first: ActionResult = null,
) {
  const [result, run, isPending] = useActionState(
    (previous: ActionResult, formData: FormData) =>
      tryAction(() => action(previous, formData)),
    first,
  );

  // A field's message goes away as soon as the person starts to fix it.
  const [beingFixed, setBeingFixed] = useState<ActionResult>(null);
  const isBeingFixed = result !== null && result === beingFixed;

  return {
    result,
    run,
    isPending,
    errorFor: (field: string) =>
      result?.field === field && !isBeingFixed ? result : null,
    formError: result?.field ? null : result,
    onEdit: () => setBeingFixed(result),
  };
}
