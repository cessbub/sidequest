"use client";

import { type ReactNode, useId, useState } from "react";
import { ActionMessage } from "@/components/action-message";
import { CharactersLeft } from "@/components/characters-left";
import { SubmitButton } from "@/components/submit-button";
import type { ActionResult } from "@/lib/types";
import { useFormAction } from "@/lib/use-form-action";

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
  const form = useFormAction(action);
  const id = useId();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={id}
          disabled={form.isPending}
          onClick={() => setIsOpen(!isOpen)}
          className={isOpen ? "button button-quiet" : "button"}
        >
          {isOpen ? "Not yet" : "I did it"}
        </button>
        {children}
      </div>

      <div id={id}>
        {isOpen && (
          <form
            action={form.run}
            className="arrive space-y-3 rounded-2xl bg-(--panel) p-4"
          >
            <label htmlFor={`${id}-memory`} className="block font-semibold">
              What do you want to remember about it?
            </label>
            <div>
              <textarea
                id={`${id}-memory`}
                name="memory"
                maxLength={500}
                rows={3}
                autoFocus
                className="field"
                value={memory}
                onChange={(event) => setMemory(event.target.value)}
              />
              <CharactersLeft text={memory} max={500} />
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <SubmitButton
                isPending={form.isPending}
                pendingLabel="Stamping..."
              >
                Stamp it
              </SubmitButton>
              <button
                type="submit"
                name="skip"
                value="yes"
                disabled={form.isPending}
                className="text-link"
              >
                Skip and stamp it
              </button>
            </div>
            <ActionMessage result={form.formError} />
          </form>
        )}
      </div>
    </div>
  );
}
