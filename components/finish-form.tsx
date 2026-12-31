"use client";

import { type ReactNode, useActionState, useId, useState } from "react";
import { ActionMessage } from "@/components/action-message";
import { tryAction } from "@/lib/try-action";
import type { ActionResult } from "@/lib/types";

// "I did it", and the memory box it opens. Other buttons for the same quest
// go in as children, so they sit beside it.
export function FinishForm({
  action,
  children,
}: {
  action: (previous: ActionResult, formData: FormData) => Promise<ActionResult>;
  children?: ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [memory, setMemory] = useState("");
  const [result, formAction, isPending] = useActionState(
    (previous: ActionResult, formData: FormData) =>
      tryAction(() => action(previous, formData)),
    null,
  );
  const boxId = useId();

  return (
    <div className="mt-auto space-y-4">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <button
          type="button"
          aria-expanded={isOpen}
          disabled={isPending}
          onClick={() => setIsOpen(!isOpen)}
          className="button"
        >
          I did it
        </button>
        {children}
      </div>

      {isOpen && (
        <form action={formAction} className="space-y-3">
          <label htmlFor={boxId} className="block font-semibold">
            What do you want to remember about it?
          </label>
          <textarea
            id={boxId}
            name="memory"
            maxLength={500}
            rows={4}
            autoFocus
            className="field"
            value={memory}
            onChange={(event) => setMemory(event.target.value)}
          />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button type="submit" disabled={isPending} className="button">
              Stamp it
            </button>
            <button
              type="submit"
              name="skip"
              value="yes"
              disabled={isPending}
              className="text-link"
            >
              Skip and stamp it
            </button>
          </div>
          <ActionMessage result={result} />
        </form>
      )}
    </div>
  );
}
