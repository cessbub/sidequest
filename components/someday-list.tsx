"use client";

import { useActionState, useState } from "react";
import { saveCard } from "@/app/actions/quests";
import { SomedayCard } from "@/components/someday-card";
import { SubmitButton } from "@/components/submit-button";
import { Toast } from "@/components/toast";
import { tryAction } from "@/lib/try-action";
import type { ActionResult, Card, CardType } from "@/lib/types";

export type SavedQuest = Card & { id: string; type: CardType };

export function SomedayList({ quests }: { quests: SavedQuest[] }) {
  // The last quest let go, so one wrong tap can be undone.
  const [letGo, setLetGo] = useState<SavedQuest | null>(null);
  const [failure, undo, isUndoing] = useActionState(
    async (): Promise<ActionResult> => {
      if (!letGo) return null;
      const result = await tryAction(() => saveCard(letGo.id));
      if (!result) setLetGo(null);
      return result;
    },
    null,
  );

  return (
    <>
      <ul className="mt-8 max-w-4xl space-y-6">
        {quests.map((quest) => {
          const { id, type, ...card } = quest;
          return (
            <li key={id}>
              <SomedayCard
                id={id}
                type={type}
                card={card}
                onLetGo={() => setLetGo(quest)}
              />
            </li>
          );
        })}
      </ul>
      {letGo && (
        <Toast
          message={failure?.message ?? `You let go of "${letGo.title}".`}
          onClose={() => setLetGo(null)}
        >
          <form action={undo}>
            <SubmitButton isPending={isUndoing} pendingLabel="Undoing...">
              Undo
            </SubmitButton>
          </form>
        </Toast>
      )}
    </>
  );
}
