import Image from "next/image";
import type { ReactNode, Ref } from "react";
import { formatMinutes } from "@/lib/deck";
import { TYPE_DETAILS } from "@/lib/type-details";
import type { Card, CardType } from "@/lib/types";

// The front of a card. Whatever a page lets people do with it goes inside.
export function CardFace({
  ref,
  id,
  type,
  card,
  children,
}: {
  ref?: Ref<HTMLElement>;
  id: string;
  type: CardType;
  card: Card;
  children: ReactNode;
}) {
  const details = TYPE_DETAILS[type];

  return (
    <article
      ref={ref}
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
        <h2 id={`${id}-title`} className="text-[1.375rem] break-words hyphens-auto">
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
        {children}
      </div>
    </article>
  );
}
