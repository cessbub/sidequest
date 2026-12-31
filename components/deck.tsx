"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { revealCard, saveCard, swapCard } from "@/app/actions/quests";
import { ActionMessage } from "@/components/action-message";
import { QuestSheet } from "@/components/quest-sheet";
import { tryAction } from "@/lib/try-action";
import { TYPE_DETAILS } from "@/lib/type-details";
import type { Card, CardSource, CardType, QuestState } from "@/lib/types";

type OpenCard = {
  id: string;
  state: Exclude<QuestState, "face_down">;
  type: CardType;
  card: Card;
  source: CardSource;
  canSwap: boolean;
};

// A face-down card has no text, so nobody can peek at it in the page source.
export type DeckCard =
  { id: string; state: "face_down"; type: CardType } | OpenCard;

const FAN = [
  "lg:-rotate-6 lg:translate-y-4",
  "lg:-rotate-3 lg:translate-y-1",
  "",
  "lg:rotate-3 lg:translate-y-1",
  "lg:rotate-6 lg:translate-y-4",
];

export function Deck({ cards }: { cards: DeckCard[] }) {
  const openCards = cards.filter((card) => card.state !== "face_down");
  const [openId, setOpenId] = useState(openCards[0]?.id);
  const open = openCards.find((card) => card.id === openId);
  // A new deck is dealt onto the table, one card after another.
  const [isNewDeck] = useState(openCards.length === 0);

  // After someone opens or swaps a card, move to its quest. The flip gets a
  // moment to play before the page scrolls.
  const sheetRef = useRef<HTMLElement>(null);
  const shown = open && `${open.id} ${open.card.title}`;
  const previous = useRef(shown);
  useEffect(() => {
    if (!shown || previous.current === shown) return;
    previous.current = shown;
    sheetRef.current?.focus({ preventScroll: true });
    const timer = setTimeout(
      () => sheetRef.current?.scrollIntoView({ block: "nearest" }),
      500,
    );
    return () => clearTimeout(timer);
  }, [shown]);

  return (
    <>
      <ol className="mx-auto flex max-w-[23rem] flex-wrap justify-center gap-3 lg:max-w-none lg:flex-nowrap lg:gap-5">
        {cards.map((card, index) => (
          <li
            key={card.id}
            className={`w-[calc((100%-1.5rem)/3)] lg:w-36 ${FAN[index] ?? ""} ${isNewDeck ? "deal-in" : ""}`}
            style={{ animationDelay: `${index * 90}ms` }}
          >
            <HandCard
              card={card}
              position={index + 1}
              total={cards.length}
              isOpen={card.id === openId}
              onOpen={() => setOpenId(card.id)}
            />
          </li>
        ))}
      </ol>

      <div className="mx-auto mt-8 max-w-4xl">
        {open ? (
          <QuestSheet
            key={`${open.id} ${open.card.title}`}
            ref={sheetRef}
            id={open.id}
            type={open.type}
            card={open.card}
          >
            {open.source === "prepared" && (
              <p className="italic">From our own collection</p>
            )}
            <DeckActions key={open.id} open={open} />
          </QuestSheet>
        ) : (
          <p className="text-center text-lg">
            Tap a card to discover your next experience.
          </p>
        )}
      </div>
    </>
  );
}

function HandCard({
  card,
  position,
  total,
  isOpen,
  onOpen,
}: {
  card: DeckCard;
  position: number;
  total: number;
  isOpen: boolean;
  onOpen: () => void;
}) {
  const [result, reveal, isRevealing] = useActionState(async () => {
    const failure = await tryAction(() => revealCard(card.id));
    if (!failure) onOpen();
    return failure;
  }, null);
  const isFaceDown = card.state === "face_down";

  return (
    <form action={reveal}>
      <button
        type={isFaceDown ? "submit" : "button"}
        onClick={isFaceDown ? undefined : onOpen}
        disabled={isRevealing}
        aria-pressed={isFaceDown ? undefined : isOpen}
        aria-label={
          isFaceDown
            ? `Card ${position} of ${total}, face down`
            : `${TYPE_DETAILS[card.type].name}: ${card.card.title}`
        }
        data-waiting={isRevealing}
        className="hand-card"
      >
        <span className="hand-card-faces" data-open={!isFaceDown}>
          <Image
            src="/card-back.png"
            alt=""
            width={325}
            height={480}
            loading="eager"
          />
          {/* Always here, so the picture is ready when the card turns. */}
          <Image
            src={`/cards/${card.type}.png`}
            alt=""
            width={474}
            height={700}
            sizes="10rem"
            loading="eager"
            className="hand-card-front"
          />
        </span>
      </button>
      {!isFaceDown && (
        <p aria-hidden="true" className="mt-2 text-center leading-snug">
          <span className="hidden lg:block">{card.card.title}</span>
          {card.state === "saved" && <span className="font-bold">Saved</span>}
          {card.state === "done" && <span className="font-bold">Done</span>}
        </p>
      )}
      <ActionMessage result={result} />
    </form>
  );
}

function DeckActions({ open }: { open: OpenCard }) {
  const [saveResult, save, isSaving] = useActionState(
    () => tryAction(() => saveCard(open.id)),
    null,
  );
  const [swapResult, swap, isSwapping] = useActionState(
    () => tryAction(() => swapCard(open.id)),
    null,
  );
  const isBusy = isSaving || isSwapping;

  if (open.state === "done") return <p className="font-bold">Done</p>;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <form action={save}>
          <button
            type="submit"
            disabled={isBusy || open.state === "saved"}
            className="button"
          >
            {open.state === "saved" ? "Saved" : "Save to the someday list"}
          </button>
        </form>
        {open.state === "saved" && (
          <Link href="/someday" className="text-link">
            Someday list
          </Link>
        )}
        {open.state === "revealed" && open.canSwap && (
          <form action={swap}>
            <button type="submit" disabled={isBusy} className="text-link">
              Swap
            </button>
          </form>
        )}
      </div>
      {open.state === "revealed" && (
        <ActionMessage result={saveResult ?? swapResult} />
      )}
      {/* Tells a screen reader that the save worked. */}
      <p role="status" className="sr-only">
        {open.state === "saved" && "Saved"}
      </p>
    </div>
  );
}
