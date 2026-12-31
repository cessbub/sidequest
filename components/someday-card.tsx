"use client";

import { useActionState } from "react";
import { finishQuest, letGo } from "@/app/actions/quests";
import { ActionMessage } from "@/components/action-message";
import { CardFace } from "@/components/card-face";
import { FinishForm } from "@/components/finish-form";
import type { Card, CardType } from "@/lib/types";

export function SomedayCard({
  id,
  type,
  card,
}: {
  id: string;
  type: CardType;
  card: Card;
}) {
  const [result, letItGo, isPending] = useActionState(() => letGo(id), null);

  return (
    <CardFace id={id} type={type} card={card}>
      <FinishForm action={finishQuest.bind(null, id)}>
        <form action={letItGo}>
          <button type="submit" disabled={isPending} className="text-link">
            Let it go
          </button>
        </form>
      </FinishForm>
      <ActionMessage result={result} />
    </CardFace>
  );
}
