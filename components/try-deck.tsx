"use client";

import Image from "next/image";
import { useState } from "react";
import { PREPARED_CARDS } from "@/lib/prepared-cards";
import { TYPE_DETAILS } from "@/lib/type-details";
import { CARD_TYPES } from "@/lib/types";

const FAN = [
  "-rotate-8 translate-y-3",
  "-rotate-4 translate-y-1",
  "",
  "rotate-4 translate-y-1",
  "rotate-8 translate-y-3",
];

// The first prepared card of each type, in the order a deck is shown.
const SAMPLES = CARD_TYPES.map((type) =>
  PREPARED_CARDS.find((card) => card.type === type)!,
);

// Five sample cards anyone can turn over before they sign up.
export function TryDeck() {
  const [turned, setTurned] = useState<string[]>([]);
  const open = SAMPLES.find(({ type }) => type === turned.at(-1));

  return (
    <div>
      <ol
        aria-label="Sample cards"
        className="flex justify-center gap-1.5 sm:gap-3"
      >
        {SAMPLES.map(({ type, title }, index) => {
          const isTurned = turned.includes(type);
          return (
            <li
              key={type}
              className={`deal-in w-[18.5%] max-w-26 ${FAN[index]}`}
              style={{ animationDelay: `${250 + index * 90}ms` }}
            >
              <button
                type="button"
                aria-pressed={isTurned ? type === open?.type : undefined}
                aria-label={
                  isTurned
                    ? `${TYPE_DETAILS[type].name}: ${title}`
                    : `Sample card ${index + 1} of 5, face down`
                }
                onClick={() =>
                  setTurned([...turned.filter((other) => other !== type), type])
                }
                className={`hand-card ${turned.length === 0 && index === 2 ? "beckon" : ""}`}
              >
                <span className="hand-card-faces" data-open={isTurned}>
                  <Image
                    src="/card-back.png"
                    alt=""
                    width={325}
                    height={480}
                    sizes="7rem"
                    loading="eager"
                  />
                  <Image
                    src={`/cards/${type}.png`}
                    alt=""
                    width={474}
                    height={700}
                    sizes="7rem"
                    loading="eager"
                    className="hand-card-front"
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div aria-live="polite" className="mt-9 min-h-44">
        {open ? (
          <div
            key={open.type}
            className={`sheet p-5 sm:p-6 ${TYPE_DETAILS[open.type].sheet}`}
          >
            <p className="font-bold">{TYPE_DETAILS[open.type].name}</p>
            <h2 className="mt-1 text-2xl">{open.title}</h2>
            <p className="mt-2">{open.instructions}</p>
          </div>
        ) : (
          <p className="text-center text-lg">
            Tap a card to discover your next experience.
          </p>
        )}
      </div>
    </div>
  );
}
