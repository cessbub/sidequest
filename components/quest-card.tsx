"use client";

import Image from "next/image";
import { useActionState, useEffect, useRef } from "react";
import { revealCard, saveCard, swapCard } from "@/app/actions/quests";
import { ActionMessage } from "@/components/action-message";
import { CardFace } from "@/components/card-face";
import type { Card, CardSource, CardType, QuestState } from "@/lib/types";

// A face-down card only knows its place, so nobody can peek at its text in
// the page source.
export type QuestCardProps =
  | { id: string; state: "face_down"; position: number; total: number }
  | {
      id: string;
      state: Exclude<QuestState, "face_down">;
      type: CardType;
      card: Card;
      source: CardSource;
      canSwap: boolean;
    };

export function QuestCard(props: QuestCardProps) {
  const { id, state } = props;
  const [revealResult, reveal, isRevealing] = useActionState(
    () => revealCard(id),
    null,
  );
  const [swapResult, swap, isSwapping] = useActionState(
    () => swapCard(id),
    null,
  );
  const [saveResult, save, isSaving] = useActionState(() => saveCard(id), null);
  const isBusy = isRevealing || isSwapping || isSaving;

  // The pressed button disappears after a reveal or a swap. Moving focus to
  // the card keeps the keyboard in place and reads out the type and title.
  const cardRef = useRef<HTMLElement>(null);
  const title = props.state === "face_down" ? null : props.card.title;
  const previousTitle = useRef(title);
  useEffect(() => {
    if (previousTitle.current !== title) cardRef.current?.focus();
    previousTitle.current = title;
  }, [title]);

  if (props.state === "face_down") {
    return (
      <form action={reveal} className="space-y-3">
        <button
          type="submit"
          disabled={isBusy}
          aria-label={`Card ${props.position} of ${props.total}, face down`}
          className="card-back"
        >
          <Image
            src="/card-back.png"
            alt=""
            width={325}
            height={480}
            loading="eager"
            className="h-auto w-full"
          />
        </button>
        <ActionMessage result={revealResult} />
      </form>
    );
  }

  const { type, card, source, canSwap } = props;

  return (
    <CardFace ref={cardRef} id={id} type={type} card={card}>
      {source === "prepared" && <p className="italic">From our own collection</p>}

      <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2">
        {state !== "done" && (
          <form action={save}>
            <button
              type="submit"
              disabled={isBusy || state === "saved"}
              className="button"
            >
              {state === "saved" ? "Saved" : "Save"}
            </button>
          </form>
        )}
        {state === "revealed" && canSwap && (
          <form action={swap}>
            <button type="submit" disabled={isBusy} className="text-link">
              Swap
            </button>
          </form>
        )}
      </div>
      <ActionMessage result={saveResult ?? swapResult} />
    </CardFace>
  );
}
