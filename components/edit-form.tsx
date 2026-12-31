"use client";

import { useEffect, useId, useRef, useState } from "react";
import { editQuest } from "@/app/actions/quests";
import { ActionMessage } from "@/components/action-message";
import { CharactersLeft } from "@/components/characters-left";
import { SubmitButton } from "@/components/submit-button";
import { TextField } from "@/components/text-field";
import { useFormAction } from "@/lib/use-form-action";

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
  const form = useFormAction(async (_previous, formData) => {
    const failure = await editQuest(questId, formData);
    if (!failure) onClose();
    return failure;
  });
  const id = useId();

  const instructionsError = form.errorFor("instructions");
  const instructionsRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (instructionsError) instructionsRef.current?.focus();
  }, [instructionsError]);

  return (
    <form
      action={form.run}
      noValidate
      className="arrive max-w-prose space-y-4 rounded-2xl bg-(--panel) p-4"
    >
      <TextField
        label="Title"
        name="title"
        maxLength={60}
        autoFocus
        value={newTitle}
        onChange={(value) => {
          setNewTitle(value);
          form.onEdit();
        }}
        error={form.errorFor("title")}
      />
      <div>
        <label htmlFor={id} className="mb-1 block font-semibold">
          Instructions
        </label>
        <textarea
          ref={instructionsRef}
          id={id}
          name="instructions"
          maxLength={240}
          rows={4}
          aria-invalid={instructionsError ? true : undefined}
          aria-describedby={`${id}-error`}
          className="field"
          value={newInstructions}
          onChange={(event) => {
            setNewInstructions(event.target.value);
            form.onEdit();
          }}
        />
        <ActionMessage id={`${id}-error`} result={instructionsError} />
        <CharactersLeft text={newInstructions} max={240} />
      </div>
      <ActionMessage result={form.formError} />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <SubmitButton isPending={form.isPending} pendingLabel="Saving...">
          Save changes
        </SubmitButton>
        <button
          type="button"
          disabled={form.isPending}
          onClick={onClose}
          className="text-link"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
