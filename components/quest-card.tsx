"use client";

import Image from "next/image";
import { useActionState, useEffect, useRef } from "react";
import { revealCard, saveCard, swapCard } from "@/app/actions/quests";
import { ActionMessage } from "@/components/action-message";
import { formatMinutes } from "@/lib/deck";
import type { Card, CardSource, CardType, QuestState } from "@/lib/types";

const TYPE_DETAILS: Record<
  CardType,
  { name: string; meaning: string; border: string; strip: string }
> = {
  seed: {
    name: "Seed",
    meaning: "A small, low-effort experience",
    border: "border-sage",
    strip: "bg-sage",
  },
  expedition: {
    name: "Expedition",
    meaning: "A bigger adventure for another day",
    border: "border-forest",
    strip: "bg-forest text-paper",
  },
  rediscovery: {
    name: "Rediscovery",
    meaning: "Something meaningful you've forgotten",
    border: "border-lilac",
    strip: "bg-lilac",
  },
  connection: {
    name: "Connection",
    meaning: "An experience with another person",
    border: "border-guava",
    strip: "bg-guava",
  },
  wildcard: {
    name: "Wildcard",
    meaning: "Something outside your comfort zone",
    border: "border-honey",
    strip: "bg-honey",
  },
};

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
  const details = TYPE_DETAILS[type];

  return (
    <article
      ref={cardRef}
      tabIndex={-1}
      aria-labelledby={`${id}-type ${id}-title`}
      className={`flex flex-col overflow-hidden rounded-xl border-4 bg-paper ${details.border}`}
    >
      <div className={`px-4 pb-3 pt-2 ${details.strip}`}>
        <p id={`${id}-type`} className="font-bold">
          {details.name}
        </p>
        <p className="leading-snug">{details.meaning}</p>
      </div>

      <div className="flex grow flex-col gap-4 p-4">
        <Image
          src={`/${type}.png`}
          alt=""
          width={120}
          height={120}
          className="h-28 w-auto self-center object-contain"
        />
        <h2 id={`${id}-title`} className="text-2xl">
          {card.title}
        </h2>
        <p className="break-words">{card.instructions}</p>
        <dl className="space-y-2 border-t-2 border-forest/20 pt-3">
          <div>
            <dt className="inline font-bold">Time: </dt>
            <dd className="inline">{formatMinutes(card.minutes)}</dd>
          </div>
          <div>
            <dt className="inline font-bold">Cost: </dt>
            <dd className="inline">{card.cost}</dd>
          </div>
          <div>
            <dt className="inline font-bold">First step: </dt>
            <dd className="inline break-words">{card.first_step}</dd>
          </div>
        </dl>
        {source === "prepared" && (
          <p className="italic">From our own collection</p>
        )}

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
      </div>
    </article>
  );
}
