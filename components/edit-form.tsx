"use client";

import { useActionState, useId, useState } from "react";
import { editQuest } from "@/app/actions/quests";
import { ActionMessage } from "@/components/action-message";
import { tryAction } from "@/lib/try-action";

export function EditForm({
  questId,
  title,
  instructions,
  onClose,
}: {
  questId: string;
  title: string;
  instructions: string;
  onClose: () => void;
}) {
  const [newTitle, setNewTitle] = useState(title);
  const [newInstructions, setNewInstructions] = useState(instructions);
  const [result, save, isPending] = useActionState(
    async (_previous: unknown, formData: FormData) => {
      const failure = await tryAction(() => editQuest(questId, formData));
      if (!failure) onClose();
      return failure;
    },
    null,
  );
  const fieldId = useId();

  return (
    <form action={save} noValidate className="max-w-prose space-y-4">
      <div>
        <label htmlFor={`${fieldId}-title`} className="mb-1 block font-bold">
          Title
        </label>
        <input
          id={`${fieldId}-title`}
          name="title"
          maxLength={60}
          autoFocus
          className="field"
          value={newTitle}
          onChange={(event) => setNewTitle(event.target.value)}
        />
      </div>
      <div>
        <label
          htmlFor={`${fieldId}-instructions`}
          className="mb-1 block font-bold"
        >
          Instructions
        </label>
        <textarea
          id={`${fieldId}-instructions`}
          name="instructions"
          maxLength={240}
          rows={4}
          className="field"
          value={newInstructions}
          onChange={(event) => setNewInstructions(event.target.value)}
        />
      </div>
      <ActionMessage result={result} />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <button type="submit" disabled={isPending} className="button">
          Save changes
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={onClose}
          className="text-link"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
