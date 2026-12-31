import Image from "next/image";
import type { ReactNode, Ref } from "react";
import { ClockIcon, FlagIcon, PurseIcon } from "@/components/icons";
import { formatMinutes } from "@/lib/deck";
import { TYPE_DETAILS } from "@/lib/type-details";
import type { Card, CardType } from "@/lib/types";

// An open quest, with room to read it. Whatever a page lets people do with it
// goes inside. An edit form can take the place of the title and instructions.
export function QuestSheet({
  ref,
  id,
  type,
  card,
  showArt = false,
  editForm,
  children,
}: {
  ref?: Ref<HTMLElement>;
  id: string;
  type: CardType;
  card: Card;
  showArt?: boolean;
  editForm?: ReactNode;
  children: ReactNode;
}) {
  const details = TYPE_DETAILS[type];

  return (
    <article
      ref={ref}
      tabIndex={-1}
      aria-labelledby={`${id}-type ${id}-title`}
      className={`sheet flex flex-col gap-6 p-5 sm:flex-row sm:gap-8 sm:p-8 ${details.sheet}`}
    >
      {showArt && (
        <Image
          src={`/cards/${type}.png`}
          alt=""
          width={474}
          height={700}
          sizes="11rem"
          className="h-auto w-24 flex-none -rotate-2 self-start sm:w-44"
        />
      )}

      {/* Without the art there is room to put the facts beside the text. */}
      <div
        className={`grid min-w-0 grow gap-5 ${showArt ? "" : "md:grid-cols-[1fr_14rem] md:gap-x-12"}`}
      >
        <div className="min-w-0 space-y-4">
          <p>
            <span id={`${id}-type`} className="font-bold">
              {details.name}
            </span>
            <span className="block">{details.meaning}</span>
          </p>
          {editForm ? (
            <>
              <h2 id={`${id}-title`} className="sr-only">
                {card.title}
              </h2>
              {editForm}
            </>
          ) : (
            <>
              <h2
                id={`${id}-title`}
                className="long-words text-3xl sm:text-4xl"
              >
                {card.title}
              </h2>
              <p className="max-w-prose text-lg break-words whitespace-pre-line">
                {card.instructions}
              </p>
            </>
          )}
        </div>

        <dl
          className={`dotted-line flex max-w-prose flex-wrap content-start gap-x-10 gap-y-3 pt-4 ${showArt ? "" : "md:col-start-2 md:row-span-2 md:row-start-1 md:border-t-0 md:pt-0"}`}
        >
          <div>
            <dt className="flex items-center gap-1.5 font-bold">
              <ClockIcon className="size-5" /> Time
            </dt>
            <dd>{formatMinutes(card.minutes)}</dd>
          </div>
          <div className="min-w-0">
            <dt className="flex items-center gap-1.5 font-bold">
              <PurseIcon className="size-5" /> Cost
            </dt>
            <dd className="break-words">{card.cost}</dd>
          </div>
          {/* Stands out, because it's the one thing to do right now. */}
          <div className="w-full rounded-2xl bg-(--panel) p-4">
            <dt className="flex items-center gap-1.5 font-bold">
              <FlagIcon className="size-5" /> First step
            </dt>
            <dd className="mt-0.5 break-words">{card.first_step}</dd>
          </div>
        </dl>

        <div className="min-w-0 space-y-4">{children}</div>
      </div>
    </article>
  );
}
