"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { finishQuest, letGo } from "@/app/actions/quests";
import { ActionMessage } from "@/components/action-message";
import { EditForm } from "@/components/edit-form";
import { FinishForm } from "@/components/finish-form";
import { QuestSheet } from "@/components/quest-sheet";
import { tryAction } from "@/lib/try-action";
import type { Card, CardType } from "@/lib/types";

export function SomedayCard({
  id,
  type,
  card,
  onLetGo,
}: {
  id: string;
  type: CardType;
  card: Card;
  onLetGo: () => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [result, letItGo, isPending] = useActionState(
    async () => {
      const failure = await tryAction(() => letGo(id));
      if (!failure) onLetGo();
      return failure;
    },
    null,
  );

  // Closing the edit form removes the button that was pressed, so focus goes
  // back to Edit.
  const editButton = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(false);
  useEffect(() => {
    if (wasEditing.current && !isEditing) editButton.current?.focus();
    wasEditing.current = isEditing;
  }, [isEditing]);


  return (
    <QuestSheet
      id={id}
      type={type}
      card={card}
      showArt
      editForm={
        isEditing && (
          <EditForm
            questId={id}
            title={card.title}
            instructions={card.instructions}
            onClose={() => setIsEditing(false)}
          />
        )
      }
    >
      {/* Hidden, not removed, so a memory someone has started stays. */}
      <div hidden={isEditing}>
        <FinishForm action={finishQuest.bind(null, id)}>
          <button
            ref={editButton}
            type="button"
            onClick={() => setIsEditing(true)}
            className="text-link"
          >
            Edit
          </button>
          <form action={letItGo}>
            <button type="submit" disabled={isPending} className="text-link">
              Let it go
            </button>
          </form>
        </FinishForm>
      </div>
      <ActionMessage result={result} />
    </QuestSheet>
  );
}
